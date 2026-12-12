package com.festivalflow.controller;

import com.festivalflow.entity.*;
import com.festivalflow.repository.UserRepository;
import com.festivalflow.service.AuditService;
import com.festivalflow.service.OperationsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OperationsController {

    private final OperationsService ops;
    private final AuditService auditService;
    private final UserRepository userRepository;

    public OperationsController(OperationsService ops, AuditService auditService, UserRepository userRepository) {
        this.ops = ops;
        this.auditService = auditService;
        this.userRepository = userRepository;
    }

    // ---- TEAMS ----
    @GetMapping("/teams")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<Map<String, Object>> getTeams(Authentication auth, @RequestParam(required = false) boolean myTeamOnly) {
        if (myTeamOnly) {
            String userId = userRepository.findByUsername(auth.getName()).map(UserEntity::getId).orElse(null);
            return ops.getTeams(userId);
        }
        return ops.getTeams(null);
    }

    @PostMapping("/teams")
    @PreAuthorize("hasRole('ADMIN')")
    public TeamEntity createTeam(@RequestBody Map<String, String> body) {
        return ops.createTeam(body.get("name"), body.get("department"), body.get("leaderUserId"), body.get("description"));
    }

    @PostMapping("/teams/{teamId}/members")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public Map<String, String> addMember(@PathVariable String teamId, @RequestBody Map<String, String> body) {
        ops.addTeamMember(teamId, body.get("volunteerId"));
        return Map.of("status", "added");
    }

    // ---- SHIFTS ----
    @GetMapping("/shifts")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<ShiftEntity> getShifts() {
        return ops.getShifts();
    }

    @PostMapping("/shifts")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public ShiftEntity createShift(@RequestBody ShiftEntity shift) {
        return ops.createShift(shift);
    }

    @GetMapping("/shifts/requests")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<ShiftRequestEntity> getShiftRequests(@RequestParam(required = false) String volunteerId) {
        return ops.getShiftRequests(volunteerId);
    }

    @PostMapping("/shifts/requests")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public ShiftRequestEntity createShiftRequest(@RequestBody Map<String, String> body) {
        return ops.createShiftRequest(body.get("shiftId"), body.get("volunteerId"), body.get("requestType"), body.get("reason"));
    }

    @PostMapping("/shifts/requests/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public ShiftRequestEntity reviewShiftRequest(@PathVariable String id, @RequestBody Map<String, String> body, Authentication auth) {
        return ops.reviewShiftRequest(id, body.get("status"), auth.getName());
    }

    // ---- TASKS ----
    @GetMapping("/tasks")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<Map<String, Object>> getTasks(@RequestParam(required = false) String volunteerId) {
        return ops.getTasks(volunteerId);
    }

    @PostMapping("/tasks")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    @SuppressWarnings("unchecked")
    public TaskEntity createTask(@RequestBody Map<String, Object> body, Authentication auth) {
        return ops.createTask(
                (String) body.get("title"),
                (String) body.get("description"),
                (String) body.get("priority"),
                (String) body.get("deadline"),
                (String) body.get("teamId"),
                (String) body.get("activityId"),
                (List<String>) body.get("assigneeIds"),
                auth.getName()
        );
    }

    @PostMapping("/tasks/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public TaskEntity updateTaskStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ops.updateTaskStatus(id, body.get("status"), body.get("completionProof"));
    }

    // ---- EMERGENCY REPLACEMENTS ----
    @GetMapping("/emergency")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public List<EmergencyRequestEntity> getEmergencyRequests() {
        return ops.getEmergencyRequests();
    }

    @GetMapping("/emergency/suggestions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public List<Map<String, Object>> suggestReplacements(@RequestParam String activityId, @RequestParam String excludedVolunteerId) {
        return ops.suggestReplacements(activityId, excludedVolunteerId);
    }

    @PostMapping("/emergency")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public EmergencyRequestEntity createEmergency(@RequestBody Map<String, String> body, Authentication auth) {
        return ops.createEmergencyRequest(body.get("volunteerId"), body.get("activityId"), body.get("reason"), auth.getName());
    }

    @PostMapping("/emergency/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public EmergencyRequestEntity approveEmergency(@PathVariable String id, @RequestBody Map<String, String> body, Authentication auth) {
        return ops.approveEmergencyReplacement(id, body.get("replacementVolunteerId"), auth.getName());
    }

    // ---- VENUE MAP ----
    @GetMapping("/venue")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<VenueLocationEntity> getVenueLocations() {
        return ops.getVenueLocations();
    }

    @PostMapping("/venue")
    @PreAuthorize("hasRole('ADMIN')")
    public VenueLocationEntity saveVenueLocation(@RequestBody VenueLocationEntity loc) {
        return ops.saveVenueLocation(loc);
    }

    @DeleteMapping("/venue/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteVenueLocation(@PathVariable String id) {
        ops.deleteVenueLocation(id);
    }

    // ---- NOTIFICATIONS & AUDIT ----
    @GetMapping("/notifications")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<NotificationEntity> getNotifications(Authentication auth) {
        String role = auth.getAuthorities().iterator().next().getAuthority();
        String userId = userRepository.findByUsername(auth.getName()).map(UserEntity::getId).orElse("");
        return ops.getNotifications(role, userId);
    }

    @PostMapping("/notifications/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public NotificationEntity markRead(@PathVariable String id) {
        return ops.markNotificationRead(id);
    }

    @GetMapping("/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AuditLogEntity> getAuditLogs() {
        return auditService.getRecentLogs();
    }
}
