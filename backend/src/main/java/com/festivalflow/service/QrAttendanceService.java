package com.festivalflow.service;

import com.festivalflow.entity.AttendanceRecordEntity;
import com.festivalflow.entity.QrCredentialEntity;
import com.festivalflow.entity.VolunteerEntity;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.repository.AttendanceRecordRepository;
import com.festivalflow.repository.QrCredentialRepository;
import com.festivalflow.repository.VolunteerRepository;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.*;

@Service
public class QrAttendanceService {

    private final QrCredentialRepository qrRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final VolunteerRepository volunteerRepository;
    private final FestivalDataService dataService;
    private final AuditService auditService;
    private final LiveEventService liveEventService;

    public QrAttendanceService(
            QrCredentialRepository qrRepository,
            AttendanceRecordRepository attendanceRepository,
            VolunteerRepository volunteerRepository,
            FestivalDataService dataService,
            AuditService auditService,
            LiveEventService liveEventService
    ) {
        this.qrRepository = qrRepository;
        this.attendanceRepository = attendanceRepository;
        this.volunteerRepository = volunteerRepository;
        this.dataService = dataService;
        this.auditService = auditService;
        this.liveEventService = liveEventService;
    }

    @Transactional
    public Map<String, Object> getOrIssueQr(String volunteerId) {
        VolunteerEntity vol = volunteerRepository.findById(volunteerId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + volunteerId));
        String festId = dataService.getActiveFestival().getId();

        QrCredentialEntity cred = qrRepository.findByVolunteerIdAndFestivalIdAndActiveTrue(volunteerId, festId)
                .orElseGet(() -> {
                    QrCredentialEntity c = new QrCredentialEntity();
                    c.setId("qr-" + UUID.randomUUID().toString().substring(0, 8));
                    c.setVolunteerId(volunteerId);
                    c.setFestivalId(festId);
                    // Opaque revocable token: contains NO personal info
                    c.setToken("FF-QR-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase());
                    c.setActive(true);
                    return qrRepository.save(c);
                });

        return Map.of(
                "volunteerId", vol.getId(),
                "volunteerName", vol.getFullName(),
                "token", cred.getToken(),
                "issuedAt", cred.getIssuedAt().toString(),
                "qrImageBase64", generateQrPngBase64(cred.getToken())
        );
    }

    @Transactional
    public Map<String, Object> revokeAndReissue(String volunteerId) {
        String festId = dataService.getActiveFestival().getId();
        qrRepository.findByVolunteerIdAndFestivalIdAndActiveTrue(volunteerId, festId).ifPresent(c -> {
            c.setActive(false);
            c.setRevokedAt(Instant.now());
            qrRepository.save(c);
        });
        return getOrIssueQr(volunteerId);
    }

    @Transactional
    public AttendanceRecordEntity scanCheckInOrOut(String token, String action, String verifiedBy) {
        QrCredentialEntity cred = qrRepository.findByTokenAndActiveTrue(token)
                .orElseThrow(() -> new ValidationException("Invalid or revoked QR credential."));

        String festId = dataService.getActiveFestival().getId();
        if (!cred.getFestivalId().equals(festId)) {
            throw new ValidationException("QR credential does not belong to the active festival.");
        }

        VolunteerEntity vol = volunteerRepository.findById(cred.getVolunteerId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found for QR credential."));

        List<AttendanceRecordEntity> existing = attendanceRepository.findByVolunteerIdOrderByCheckInTimeDesc(vol.getId());
        Optional<AttendanceRecordEntity> openSession = existing.stream()
                .filter(r -> r.getFestivalId().equals(festId) && r.getCheckOutTime() == null)
                .findFirst();

        if ("CHECK_OUT".equalsIgnoreCase(action)) {
            AttendanceRecordEntity rec = openSession
                    .orElseThrow(() -> new ValidationException("Volunteer " + vol.getFullName() + " has no active check-in session to check out."));
            rec.setCheckOutTime(Instant.now());
            attendanceRepository.save(rec);
            auditService.log("QR_CHECK_OUT", "Attendance", rec.getId(), "Volunteer " + vol.getFullName() + " checked out via QR");
            liveEventService.broadcast("ATTENDANCE", vol.getFullName() + " checked out", Map.of("volunteerId", vol.getId()));
            return rec;
        }

        // Duplicate check-in prevention
        if (openSession.isPresent()) {
            throw new ValidationException("Duplicate check-in blocked: " + vol.getFullName() + " is already checked in.");
        }

        AttendanceRecordEntity rec = new AttendanceRecordEntity();
        rec.setId("att-" + UUID.randomUUID().toString().substring(0, 8));
        rec.setVolunteerId(vol.getId());
        rec.setFestivalId(festId);
        rec.setStatus("Present");
        rec.setCheckInTime(Instant.now());
        rec.setMethod("QR");
        rec.setVerifiedBy(verifiedBy);
        attendanceRepository.save(rec);

        vol.setAttendanceStatus("Present");
        volunteerRepository.save(vol);

        auditService.log("QR_CHECK_IN", "Attendance", rec.getId(), "Volunteer " + vol.getFullName() + " checked in via QR");
        liveEventService.broadcast("ATTENDANCE", vol.getFullName() + " checked in via QR", Map.of("volunteerId", vol.getId()));
        return rec;
    }

    @Transactional
    public AttendanceRecordEntity manualAttendance(String volunteerId, String status, String verifiedBy, String notes) {
        VolunteerEntity vol = volunteerRepository.findById(volunteerId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + volunteerId));
        String festId = dataService.getActiveFestival().getId();

        AttendanceRecordEntity rec = new AttendanceRecordEntity();
        rec.setId("att-" + UUID.randomUUID().toString().substring(0, 8));
        rec.setVolunteerId(vol.getId());
        rec.setFestivalId(festId);
        rec.setStatus(status);
        rec.setCheckInTime(Instant.now());
        rec.setMethod("MANUAL");
        rec.setVerifiedBy(verifiedBy);
        rec.setNotes(notes);
        attendanceRepository.save(rec);

        vol.setAttendanceStatus(status);
        volunteerRepository.save(vol);

        auditService.log("MANUAL_ATTENDANCE", "Attendance", rec.getId(), vol.getFullName() + " marked " + status);
        liveEventService.broadcast("ATTENDANCE", vol.getFullName() + " marked " + status, Map.of("volunteerId", vol.getId(), "status", status));
        return rec;
    }

    public List<AttendanceRecordEntity> getFestivalAttendance() {
        return attendanceRepository.findByFestivalId(dataService.getActiveFestival().getId());
    }

    public List<AttendanceRecordEntity> getVolunteerAttendance(String volunteerId) {
        return attendanceRepository.findByVolunteerIdOrderByCheckInTimeDesc(volunteerId);
    }

    private String generateQrPngBase64(String content) {
        try {
            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(content, BarcodeFormat.QR_CODE, 240, 240);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", out);
            return "data:image/png;base64," + Base64.getEncoder().encodeToString(out.toByteArray());
        } catch (Exception e) {
            throw new IllegalStateException("Failed to render QR code", e);
        }
    }
}
