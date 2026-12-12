package com.festivalflow.controller;

import com.festivalflow.model.Volunteer;
import com.festivalflow.service.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/live")
public class CommandCenterController {

    private final LiveEventService liveEventService;
    private final FestivalDataService dataService;
    private final OperationsService opsService;
    private final AllocationService allocationService;
    private final AuditService auditService;

    public CommandCenterController(
            LiveEventService liveEventService,
            FestivalDataService dataService,
            OperationsService opsService,
            AllocationService allocationService,
            AuditService auditService
    ) {
        this.liveEventService = liveEventService;
        this.dataService = dataService;
        this.opsService = opsService;
        this.allocationService = allocationService;
        this.auditService = auditService;
    }

    @GetMapping("/stream")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public SseEmitter stream() {
        return liveEventService.subscribe();
    }

    @GetMapping("/snapshot")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public Map<String, Object> snapshot() {
        List<Volunteer> vols = dataService.getVolunteers();
        long present = vols.stream().filter(v -> "Present".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long absent = vols.stream().filter(v -> "Absent".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long pending = vols.stream().filter(v -> "Pending".equalsIgnoreCase(v.getAttendanceStatus())).count();

        var tasks = opsService.getTasks(null);
        long pendingTasks = tasks.stream().filter(t -> !"Completed".equalsIgnoreCase(String.valueOf(t.get("status")))).count();
        var emergencies = opsService.getEmergencyRequests().stream()
                .filter(e -> "Pending".equalsIgnoreCase(e.getStatus())).toList();

        Map<String, Object> snap = new LinkedHashMap<>();
        snap.put("totalVolunteers", vols.size());
        snap.put("presentCount", present);
        snap.put("absentCount", absent);
        snap.put("pendingCheckInCount", pending);
        snap.put("activeTeams", opsService.getTeams(null).size());
        snap.put("activitiesCount", dataService.getActivities().size());
        snap.put("upcomingShifts", opsService.getShifts());
        snap.put("pendingTasksCount", pendingTasks);
        snap.put("pendingEmergencies", emergencies);
        snap.put("assignedCount", allocationService.hasLatestResult() ? allocationService.getLatestResult().assignedVolunteersCount() : 0);
        snap.put("recentAudit", auditService.getRecentLogs().stream().limit(10).toList());
        return snap;
    }
}
