package com.festivalflow.service;

import com.festivalflow.entity.*;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.repository.*;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.lowagie.text.*;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfWriter;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
public class CertificateService {

    public static final String TPL_BLACK_GOLD = "TPL_LUXURY_BLACK_GOLD";
    public static final String TPL_IVORY_NAVY = "TPL_CLASSIC_IVORY_NAVY";
    public static final String TPL_FESTIVALFLOW = "TPL_FESTIVALFLOW_SIGNATURE";
    public static final String TPL_EMERALD = "TPL_EMERALD_RECOGNITION";

    private final CertificateRepository certificateRepository;
    private final CertificateTemplateRepository templateRepository;
    private final CertificateAuditRepository certAuditRepository;
    private final VolunteerRepository volunteerRepository;
    private final FestivalRepository festivalRepository;
    private final NotificationRepository notificationRepository;
    private final FestivalDataService dataService;
    private final AuditService auditService;
    private final Path storageDir = Paths.get("storage", "certificates");

    public CertificateService(
            CertificateRepository certificateRepository,
            CertificateTemplateRepository templateRepository,
            CertificateAuditRepository certAuditRepository,
            VolunteerRepository volunteerRepository,
            FestivalRepository festivalRepository,
            NotificationRepository notificationRepository,
            FestivalDataService dataService,
            AuditService auditService
    ) {
        this.certificateRepository = certificateRepository;
        this.templateRepository = templateRepository;
        this.certAuditRepository = certAuditRepository;
        this.volunteerRepository = volunteerRepository;
        this.festivalRepository = festivalRepository;
        this.notificationRepository = notificationRepository;
        this.dataService = dataService;
        this.auditService = auditService;
    }

    @PostConstruct
    public void initDefaultTemplates() {
        try {
            Files.createDirectories(storageDir);
        } catch (Exception ignored) {}
        if (templateRepository.count() == 0) {
            saveTemplate(TPL_BLACK_GOLD, "Luxury Black & Gold", TPL_BLACK_GOLD,
                    "In recognition of their valuable contribution, dedication, teamwork, and commitment towards making the festival a memorable success.");
            saveTemplate(TPL_IVORY_NAVY, "Classic Ivory & Navy", TPL_IVORY_NAVY,
                    "In recognition of their exemplary service, professionalism, and dedication throughout the festival.");
            saveTemplate(TPL_FESTIVALFLOW, "FestivalFlow Signature", TPL_FESTIVALFLOW,
                    "For bringing energy, operational excellence, and teamwork to the heart of the festival experience.");
            saveTemplate(TPL_EMERALD, "Emerald Recognition", TPL_EMERALD,
                    "Awarded with gratitude for outstanding commitment and impactful contribution to festival operations.");
        }
    }

    private void saveTemplate(String id, String name, String type, String msg) {
        CertificateTemplateEntity t = new CertificateTemplateEntity();
        t.setId(id);
        t.setName(name);
        t.setTemplateType(type);
        t.setMessageTemplate(msg);
        t.setSignatoryName("Authorized Festival Director");
        t.setSignatoryDesignation("Event Operations Lead");
        t.setActive(true);
        templateRepository.save(t);
    }

    public List<CertificateTemplateEntity> listTemplates() {
        return templateRepository.findByActiveTrueOrderByCreatedAtAsc();
    }

    @Transactional
    public CertificateTemplateEntity saveCustomTemplate(CertificateTemplateEntity tpl) {
        if (tpl.getId() == null || tpl.getId().isBlank()) {
            tpl.setId("TPL-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        }
        return templateRepository.save(tpl);
    }

    public record GenerateRequest(
            String volunteerId,
            String templateId,
            String certificateType,
            String festivalName,
            String festivalDates,
            String customMessage,
            String signatoryName,
            String signatoryDesignation,
            String roleTitle,
            String activityName,
            boolean forceReissue
    ) {}

    public String checkEligibility(VolunteerEntity vol, String festId, String certType) {
        if (!"Active".equalsIgnoreCase(vol.getAccountStatus())) {
            return "NOT_ELIGIBLE";
        }
        if ("Absent".equalsIgnoreCase(vol.getAttendanceStatus())) {
            return "NOT_ELIGIBLE";
        }
        boolean exists = certificateRepository.findByFestivalId(festId).stream()
                .anyMatch(c -> c.getVolunteerId().equals(vol.getId())
                        && certType.equalsIgnoreCase(c.getCertificateType())
                        && "VALID".equalsIgnoreCase(c.getVerificationStatus()));
        return exists ? "ALREADY_ISSUED" : "ELIGIBLE";
    }

    public List<Map<String, Object>> getEligibilityList(String certType) {
        String festId = dataService.getActiveFestivalId();
        String type = (certType != null && !certType.isBlank()) ? certType : "Certificate of Appreciation";
        return volunteerRepository.findByFestivalId(festId).stream().map(v -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("volunteerId", v.getId());
            m.put("name", v.getFullName());
            m.put("department", v.getDepartment() != null ? v.getDepartment() : "General");
            m.put("roleTitle", v.getRoleTitle() != null ? v.getRoleTitle() : "Festival Volunteer");
            m.put("attendanceStatus", v.getAttendanceStatus());
            m.put("demoData", v.isDemo());
            m.put("eligibilityStatus", checkEligibility(v, festId, type));
            return m;
        }).toList();
    }

    @Transactional
    public CertificateEntity issueCertificate(String volunteerId, String roleTitle, String activityName, String issuedBy) {
        return generateCertificate(new GenerateRequest(
                volunteerId, TPL_BLACK_GOLD, "Certificate of Appreciation",
                null, null, null, null, null, roleTitle, activityName, false
        ), issuedBy);
    }

    @Transactional
    public CertificateEntity generateCertificate(GenerateRequest req, String issuedBy) {
        VolunteerEntity vol = volunteerRepository.findById(req.volunteerId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + req.volunteerId()));
        FestivalEntity fest = festivalRepository.findById(dataService.getActiveFestivalId())
                .orElseThrow(() -> new ResourceNotFoundException("Active festival not found"));

        String certType = (req.certificateType() != null && !req.certificateType().isBlank())
                ? req.certificateType() : "Certificate of Appreciation";
        String templateId = (req.templateId() != null && !req.templateId().isBlank())
                ? req.templateId() : TPL_BLACK_GOLD;

        String elig = checkEligibility(vol, fest.getId(), certType);
        if ("NOT_ELIGIBLE".equals(elig)) {
            throw new ValidationException("Volunteer " + vol.getFullName() + " is not eligible for a certificate (status: " + vol.getAttendanceStatus() + ").");
        }
        if ("ALREADY_ISSUED".equals(elig) && !req.forceReissue()) {
            throw new ValidationException("Duplicate certificate prevented: valid " + certType + " already issued for " + vol.getFullName() + ".");
        }

        CertificateTemplateEntity tpl = templateRepository.findById(templateId).orElse(null);

        CertificateEntity cert = new CertificateEntity();
        cert.setId("cert-" + UUID.randomUUID().toString().substring(0, 8));
        cert.setCertificateCode("FF-CERT-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase());
        cert.setVolunteerId(vol.getId());
        cert.setFestivalId(fest.getId());
        cert.setTemplateId(templateId);
        cert.setCertificateType(certType);
        cert.setRoleTitle((req.roleTitle() != null && !req.roleTitle().isBlank())
                ? req.roleTitle() : (vol.getRoleTitle() != null ? vol.getRoleTitle() : "Festival Volunteer"));
        cert.setActivityName((req.activityName() != null && !req.activityName().isBlank())
                ? req.activityName() : (vol.getDepartment() != null ? vol.getDepartment() : "Festival Operations"));
        cert.setDepartment(vol.getDepartment() != null ? vol.getDepartment() : "General Operations");
        cert.setFestivalName((req.festivalName() != null && !req.festivalName().isBlank()) ? req.festivalName() : fest.getName());
        cert.setFestivalDates((req.festivalDates() != null && !req.festivalDates().isBlank()) ? req.festivalDates() : fest.getEventDate());
        cert.setCustomMessage((req.customMessage() != null && !req.customMessage().isBlank())
                ? req.customMessage()
                : (tpl != null ? tpl.getMessageTemplate() : "In recognition of their valuable contribution, dedication, teamwork, and commitment towards making the festival a memorable success."));
        cert.setSignatoryName((req.signatoryName() != null && !req.signatoryName().isBlank())
                ? req.signatoryName() : (tpl != null && tpl.getSignatoryName() != null ? tpl.getSignatoryName() : "Authorized Festival Signatory"));
        cert.setSignatoryDesignation((req.signatoryDesignation() != null && !req.signatoryDesignation().isBlank())
                ? req.signatoryDesignation() : (tpl != null && tpl.getSignatoryDesignation() != null ? tpl.getSignatoryDesignation() : "Event Operations"));
        cert.setIssuedBy(issuedBy);
        cert.setVerificationStatus("VALID");
        cert.setQrVerificationUrl("/verify-certificate/" + cert.getCertificateCode());
        cert.setDemo(vol.isDemo());

        Path pdfPath = storageDir.resolve(cert.getCertificateCode() + ".pdf");
        cert.setPdfStorageRef(pdfPath.toString());

        CertificateEntity saved = certificateRepository.save(cert);

        // Render and persist PDF file
        byte[] pdfBytes = buildPdfBytes(saved, vol, tpl);
        try {
            Files.createDirectories(storageDir);
            Files.write(pdfPath, pdfBytes);
        } catch (Exception ignored) {}

        recordCertAudit(saved.getId(), "ISSUED", issuedBy, "Issued " + certType + " using " + templateId);
        auditService.log("CERTIFICATE_ISSUED", "Certificate", saved.getId(), "Issued to " + vol.getFullName());

        if (vol.getUserId() != null) {
            NotificationEntity n = new NotificationEntity();
            n.setId("notif-" + UUID.randomUUID().toString().substring(0, 6));
            n.setUserId(vol.getUserId());
            n.setTitle("Certificate Issued");
            n.setMessage("Your " + certType + " (" + saved.getCertificateCode() + ") is ready to download.");
            n.setCategory("CERTIFICATE");
            notificationRepository.save(n);
        }

        return saved;
    }

    @Transactional
    public List<CertificateEntity> bulkGenerate(List<String> volunteerIds, GenerateRequest baseReq, String issuedBy) {
        List<CertificateEntity> generated = new ArrayList<>();
        for (String vId : volunteerIds) {
            try {
                GenerateRequest item = new GenerateRequest(
                        vId, baseReq.templateId(), baseReq.certificateType(),
                        baseReq.festivalName(), baseReq.festivalDates(), baseReq.customMessage(),
                        baseReq.signatoryName(), baseReq.signatoryDesignation(),
                        null, null, baseReq.forceReissue()
                );
                generated.add(generateCertificate(item, issuedBy));
            } catch (ValidationException ignored) {
                // Skip ineligible or already-issued when running bulk
            }
        }
        return generated;
    }

    @Transactional
    public CertificateEntity revokeCertificate(String certId, String reason, String actor) {
        CertificateEntity cert = certificateRepository.findById(certId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certId));
        cert.setVerificationStatus("REVOKED");
        cert.setRevokedAt(Instant.now());
        cert.setRevokeReason(reason != null && !reason.isBlank() ? reason : "Revoked by Administrator");
        CertificateEntity saved = certificateRepository.save(cert);
        recordCertAudit(certId, "REVOKED", actor, cert.getRevokeReason());
        auditService.log("CERTIFICATE_REVOKED", "Certificate", certId, cert.getRevokeReason());
        return saved;
    }

    @Transactional
    public CertificateEntity reissueCertificate(String certId, String actor) {
        CertificateEntity old = certificateRepository.findById(certId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certId));
        if ("VALID".equalsIgnoreCase(old.getVerificationStatus())) {
            revokeCertificate(certId, "Superseded by authorized reissue", actor);
        }
        CertificateEntity reissued = generateCertificate(new GenerateRequest(
                old.getVolunteerId(), old.getTemplateId(), old.getCertificateType(),
                old.getFestivalName(), old.getFestivalDates(), old.getCustomMessage(),
                old.getSignatoryName(), old.getSignatoryDesignation(),
                old.getRoleTitle(), old.getActivityName(), true
        ), actor);
        recordCertAudit(reissued.getId(), "REISSUED", actor, "Reissued replacing " + old.getCertificateCode());
        return reissued;
    }

    public List<CertificateEntity> listFestivalCertificates() {
        return certificateRepository.findByFestivalId(dataService.getActiveFestivalId());
    }

    public List<CertificateEntity> listVolunteerCertificates(String volunteerId) {
        return certificateRepository.findByVolunteerId(volunteerId);
    }

    public CertificateEntity verifyByCode(String code) {
        return certificateRepository.findByCertificateCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + code));
    }

    public Map<String, Object> publicVerify(String code) {
        Optional<CertificateEntity> opt = certificateRepository.findByCertificateCode(code);
        if (opt.isEmpty()) {
            return Map.of("status", "UNKNOWN", "valid", false, "certificateId", code, "message", "No certificate found with this ID.");
        }
        CertificateEntity c = opt.get();
        String recipientName = volunteerRepository.findById(c.getVolunteerId()).map(VolunteerEntity::getFullName).orElse("Recipient");
        boolean isValid = "VALID".equalsIgnoreCase(c.getVerificationStatus());
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", c.getVerificationStatus());
        res.put("valid", isValid);
        res.put("certificateId", c.getCertificateCode());
        res.put("recipientName", recipientName);
        res.put("festivalName", c.getFestivalName());
        res.put("certificateType", c.getCertificateType());
        res.put("department", c.getDepartment() != null ? c.getDepartment() : "Operations");
        res.put("role", c.getRoleTitle());
        res.put("issueDate", DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneId.systemDefault()).format(c.getIssuedAt()));
        res.put("issuingOrganization", "FestivalFlow Event Operations");
        res.put("revokedAt", c.getRevokedAt() != null ? c.getRevokedAt().toString() : null);
        return res;
    }

    public Map<String, Object> getStatistics() {
        String festId = dataService.getActiveFestivalId();
        List<CertificateEntity> certs = certificateRepository.findByFestivalId(festId);
        List<VolunteerEntity> vols = volunteerRepository.findByFestivalId(festId);

        long validCount = certs.stream().filter(c -> "VALID".equalsIgnoreCase(c.getVerificationStatus())).count();
        long revokedCount = certs.stream().filter(c -> "REVOKED".equalsIgnoreCase(c.getVerificationStatus())).count();
        long eligibleVols = vols.stream().filter(v -> "ELIGIBLE".equals(checkEligibility(v, festId, "Certificate of Appreciation"))).count();

        return Map.of(
                "totalIssued", certs.size(),
                "validCertificates", validCount,
                "revokedCertificates", revokedCount,
                "eligibleVolunteers", eligibleVols,
                "templatesCount", templateRepository.count()
        );
    }

    public List<CertificateAuditEntity> getAuditHistory() {
        return certAuditRepository.findTop100ByOrderByCreatedAtDesc();
    }

    public byte[] renderPdf(String certificateId) {
        CertificateEntity cert = certificateRepository.findById(certificateId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certificateId));
        if (cert.getPdfStorageRef() != null) {
            Path p = Paths.get(cert.getPdfStorageRef());
            if (Files.exists(p)) {
                try {
                    return Files.readAllBytes(p);
                } catch (Exception ignored) {}
            }
        }
        VolunteerEntity vol = volunteerRepository.findById(cert.getVolunteerId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found"));
        CertificateTemplateEntity tpl = cert.getTemplateId() != null
                ? templateRepository.findById(cert.getTemplateId()).orElse(null) : null;
        return buildPdfBytes(cert, vol, tpl);
    }

    public byte[] exportBulkZip(List<String> certIds) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos)) {
            for (String id : certIds) {
                CertificateEntity cert = certificateRepository.findById(id).orElse(null);
                if (cert == null) continue;
                byte[] pdf = renderPdf(id);
                zos.putNextEntry(new ZipEntry(cert.getCertificateCode() + ".pdf"));
                zos.write(pdf);
                zos.closeEntry();
            }
            zos.finish();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to create ZIP archive", e);
        }
    }

    private byte[] buildPdfBytes(CertificateEntity cert, VolunteerEntity vol, CertificateTemplateEntity tpl) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Rectangle pageSize = PageSize.A4.rotate(); // 842 x 595 pt
        Document doc = new Document(pageSize, 0, 0, 0, 0);
        PdfWriter writer = PdfWriter.getInstance(doc, baos);
        doc.open();

        PdfContentByte cb = writer.getDirectContent();
        float w = pageSize.getWidth();
        float h = pageSize.getHeight();
        String templateType = tpl != null ? tpl.getTemplateType() : (cert.getTemplateId() != null ? cert.getTemplateId() : TPL_BLACK_GOLD);

        // Template-specific palette & vector composition
        Color bgColor;
        Color primaryBorder;
        Color accentColor;
        Color titleColor;
        Color bodyColor;
        Color mutedColor;

        switch (templateType) {
            case TPL_IVORY_NAVY -> {
                bgColor = new Color(250, 246, 238);
                primaryBorder = new Color(15, 23, 42);
                accentColor = new Color(197, 157, 59);
                titleColor = new Color(15, 23, 42);
                bodyColor = new Color(51, 65, 85);
                mutedColor = new Color(100, 116, 139);
            }
            case TPL_FESTIVALFLOW -> {
                bgColor = new Color(13, 10, 26);
                primaryBorder = new Color(139, 92, 246);
                accentColor = new Color(196, 255, 62);
                titleColor = new Color(245, 247, 255);
                bodyColor = new Color(203, 213, 225);
                mutedColor = new Color(167, 139, 250);
            }
            case TPL_EMERALD -> {
                bgColor = new Color(248, 251, 249);
                primaryBorder = new Color(5, 150, 105);
                accentColor = new Color(197, 157, 59);
                titleColor = new Color(6, 78, 59);
                bodyColor = new Color(55, 65, 81);
                mutedColor = new Color(107, 114, 128);
            }
            default -> { // TPL_BLACK_GOLD
                bgColor = new Color(11, 12, 16);
                primaryBorder = new Color(212, 175, 55);
                accentColor = new Color(212, 175, 55);
                titleColor = new Color(250, 245, 230);
                bodyColor = new Color(209, 213, 219);
                mutedColor = new Color(180, 150, 75);
            }
        }

        // Full-bleed background
        cb.setColorFill(bgColor);
        cb.rectangle(0, 0, w, h);
        cb.fill();

        // Template-distinct structural accents
        if (TPL_EMERALD.equals(templateType)) {
            cb.setColorFill(primaryBorder);
            cb.rectangle(0, 0, 28, h);
            cb.fill();
        } else if (TPL_FESTIVALFLOW.equals(templateType)) {
            cb.setColorFill(primaryBorder);
            cb.rectangle(0, h - 18, w, 18);
            cb.fill();
            cb.setColorFill(accentColor);
            cb.rectangle(0, h - 22, 220, 4);
            cb.fill();
        }

        // Outer & Inner Borders
        cb.setColorStroke(primaryBorder);
        cb.setLineWidth(2.2f);
        cb.rectangle(26, 26, w - 52, h - 52);
        cb.stroke();

        cb.setColorStroke(accentColor);
        cb.setLineWidth(0.8f);
        cb.rectangle(36, 36, w - 72, h - 72);
        cb.stroke();

        // Official FestivalFlow Seal (top-right)
        float sealX = w - 104;
        float sealY = h - 98;
        cb.setColorStroke(accentColor);
        cb.setLineWidth(1.6f);
        cb.circle(sealX, sealY, 30);
        cb.stroke();
        cb.setLineWidth(0.7f);
        cb.circle(sealX, sealY, 24);
        cb.stroke();

        // Fonts
        Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, accentColor);
        Font sealFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7, accentColor);
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 28, titleColor);
        Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 13, bodyColor);
        Font nameFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 32, accentColor);
        Font metaFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, titleColor);
        Font smallFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, mutedColor);

        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase("OFFICIAL", sealFont), sealX, sealY + 3, 0);
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase("VERIFIED", sealFont), sealX, sealY - 7, 0);

        float cx = w / 2f;
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase("FESTIVALFLOW  •  EVENT RECOGNITION", brandFont), cx, h - 76, 0);
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase(cert.getCertificateType().toUpperCase(), titleFont), cx, h - 126, 0);

        // Decorative divider
        cb.setColorStroke(accentColor);
        cb.setLineWidth(1.2f);
        cb.moveTo(cx - 110, h - 144);
        cb.lineTo(cx + 110, h - 144);
        cb.stroke();

        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase("This certificate is proudly presented to", subFont), cx, h - 180, 0);
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase(vol.getFullName(), nameFont), cx, h - 224, 0);

        // Underline under recipient name
        cb.setColorStroke(primaryBorder);
        cb.setLineWidth(0.9f);
        cb.moveTo(cx - 170, h - 238);
        cb.lineTo(cx + 170, h - 238);
        cb.stroke();

        // Wrapped custom message
        try {
            ColumnText ct = new ColumnText(cb);
            ct.setSimpleColumn(120, h - 320, w - 120, h - 252);
            Paragraph msgP = new Paragraph(cert.getCustomMessage() != null ? cert.getCustomMessage() : "", subFont);
            msgP.setAlignment(Element.ALIGN_CENTER);
            msgP.setLeading(18f);
            ct.addElement(msgP);
            ct.go();
        } catch (Exception ignored) {}

        // Metadata Row
        String dateStr = DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneId.systemDefault()).format(cert.getIssuedAt());
        String metaLine = String.format("Department: %s    |    Role: %s    |    Event: %s",
                cert.getDepartment(), cert.getRoleTitle(), cert.getFestivalName());
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase(metaLine, metaFont), cx, 168, 0);
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER,
                new Phrase("Issue Date: " + dateStr + "    •    Certificate ID: " + cert.getCertificateCode(), smallFont), cx, 146, 0);

        // Signatory Block (left)
        float sigX = 175;
        cb.setColorStroke(mutedColor);
        cb.setLineWidth(0.9f);
        cb.moveTo(sigX - 95, 92);
        cb.lineTo(sigX + 95, 92);
        cb.stroke();
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER,
                new Phrase(cert.getSignatoryName() != null ? cert.getSignatoryName() : "Authorized Signatory", metaFont), sigX, 76, 0);
        ColumnText.showTextAligned(cb, Element.ALIGN_CENTER,
                new Phrase(cert.getSignatoryDesignation() != null ? cert.getSignatoryDesignation() : "Event Operations", smallFont), sigX, 62, 0);

        // Optional uploaded signature image
        if (tpl != null && tpl.getSignatureDataUrl() != null && tpl.getSignatureDataUrl().contains(",")) {
            try {
                byte[] sigBytes = Base64.getDecoder().decode(tpl.getSignatureDataUrl().split(",", 2)[1]);
                Image sigImg = Image.getInstance(sigBytes);
                sigImg.scaleToFit(120, 38);
                sigImg.setAbsolutePosition(sigX - (sigImg.getScaledWidth() / 2f), 96);
                doc.add(sigImg);
            } catch (Exception ignored) {}
        }

        // QR Verification Code (bottom-right)
        try {
            String verifyUrl = "https://festivalflow.local/verify-certificate/" + cert.getCertificateCode();
            QRCodeWriter qrWriter = new QRCodeWriter();
            BitMatrix matrix = qrWriter.encode(verifyUrl, BarcodeFormat.QR_CODE, 120, 120);
            ByteArrayOutputStream qrOut = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", qrOut);
            Image qrImg = Image.getInstance(qrOut.toByteArray());
            qrImg.scaleAbsolute(68, 68);
            qrImg.setAbsolutePosition(w - 134, 56);
            doc.add(qrImg);
            ColumnText.showTextAligned(cb, Element.ALIGN_CENTER, new Phrase("Scan to Verify", smallFont), w - 100, 44, 0);
        } catch (Exception ignored) {}

        doc.close();
        return baos.toByteArray();
    }

    private void recordCertAudit(String certId, String action, String actor, String reason) {
        CertificateAuditEntity a = new CertificateAuditEntity();
        a.setCertificateId(certId);
        a.setAction(action);
        a.setPerformedBy(actor);
        a.setReason(reason);
        certAuditRepository.save(a);
    }
}
