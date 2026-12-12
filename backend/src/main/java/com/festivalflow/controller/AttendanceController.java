package com.festivalflow.controller;

import com.festivalflow.entity.AttendanceRecordEntity;
import com.festivalflow.service.QrAttendanceService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final QrAttendanceService qrService;

    public AttendanceController(QrAttendanceService qrService) {
        this.qrService = qrService;
    }

    @GetMapping("/qr/{volunteerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public Map<String, Object> getQr(@PathVariable String volunteerId) {
        return qrService.getOrIssueQr(volunteerId);
    }

    @PostMapping("/qr/{volunteerId}/revoke")
    @PreAuthorize("hasAnyRole('ADMIN', 'VOLUNTEER')")
    public Map<String, Object> revokeQr(@PathVariable String volunteerId) {
        return qrService.revokeAndReissue(volunteerId);
    }

    @PostMapping("/scan")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public AttendanceRecordEntity scan(@RequestBody Map<String, String> body, Authentication auth) {
        String token = body.get("token");
        String action = body.getOrDefault("action", "CHECK_IN");
        return qrService.scanCheckInOrOut(token, action, auth.getName());
    }

    @PostMapping("/manual")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public AttendanceRecordEntity manual(@RequestBody Map<String, String> body, Authentication auth) {
        return qrService.manualAttendance(
                body.get("volunteerId"),
                body.get("status"),
                auth.getName(),
                body.getOrDefault("notes", "")
        );
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public List<AttendanceRecordEntity> getAll() {
        return qrService.getFestivalAttendance();
    }

    @GetMapping("/volunteer/{volunteerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<AttendanceRecordEntity> getByVolunteer(@PathVariable String volunteerId) {
        return qrService.getVolunteerAttendance(volunteerId);
    }
}
