package com.festivalflow.service;

import com.festivalflow.dto.AssignmentMappingDto;
import com.festivalflow.entity.*;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.CompatibilityCell;
import com.festivalflow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class OperationsService {

    private final TeamRepository teamRepository;
    private final TeamMembershipRepository membershipRepository;
    private final ShiftRepository shiftRepository;
    private final ShiftRequestRepository shiftRequestRepository;
    private final TaskRepository taskRepository;
    private final TaskAssignmentRepository taskAssignmentRepository;
    private final EmergencyRequestRepository emergencyRepository;
    private final VenueLocationRepository venueRepository;
    private final NotificationRepository notificationRepository;
    private final VolunteerRepository volunteerRepository;
    private final ActivityRepository activityRepository;
    private final FestivalDataService dataService;
    private final AllocationService allocationService;
    private final AuditService auditService;
    private final LiveEventService liveEventService;

    public OperationsService(
            TeamRepository teamRepository,
            TeamMembershipRepository membershipRepository,
            ShiftRepository shiftRepository,
            ShiftRequestRepository shiftRequestRepository,
            TaskRepository taskRepository,
            TaskAssignmentRepository taskAssignmentRepository,
            EmergencyRequestRepository emergencyRepository,
            VenueLocationRepository venueRepository,
            NotificationRepository notificationRepository,
            VolunteerRepository volunteerRepository,
            ActivityRepository activityRepository,
            FestivalDataService dataService,
            AllocationService allocationService,
            AuditService auditService,
            LiveEventService liveEventService
    ) {
        this.teamRepository = teamRepository;
        this.membershipRepository = membershipRepository;
        this.shiftRepository = shiftRepository;
        this.shiftRequestRepository = shiftRequestRepository;
        this.taskRepository = taskRepository;
        this.taskAssignmentRepository = taskAssignmentRepository;
        this.emergencyRepository = emergencyRepository;
        this.venueRepository = venueRepository;
        this.notificationRepository = notificationRepository;
        this.volunteerRepository = volunteerRepository;
        this.activityRepository = activityRepository;
        this.dataService = dataService;
        this.allocationService = allocationService;
        this.auditService = auditService;
        this.liveEventService = liveEventService;
    }

    // ---- TEAMS ----
    public List<Map<String, Object>> getTeams(String leaderUserIdIfScoped) {
        String festId = dataService.getActiveFestival().getId();
        List<TeamEntity> teams = leaderUserIdIfScoped != null
                ? teamRepository.findByLeaderUserId(leaderUserIdIfScoped)
                : teamRepository.findByFestivalId(festId);

        List<Map<String, Object>> out = new ArrayList<>();
        for (TeamEntity t : teams) {
            List<TeamMembershipEntity> mems = membershipRepository.findByTeamId(t.getId());
            List<String> volIds = mems.stream().map(TeamMembershipEntity::getVolunteerId).toList();
            out.add(Map.of(
                    "id", t.getId(),
                    "name", t.getName(),
                    "department", t.getDepartment(),
                    "leaderUserId", t.getLeaderUserId() != null ? t.getLeaderUserId() : "",
                    "description", t.getDescription() != null ? t.getDescription() : "",
                    "memberIds", volIds,
                    "memberCount", volIds.size()
            ));
        }
        return out;
    }

    @Transactional
    public TeamEntity createTeam(String name, String department, String leaderUserId, String description) {
        TeamEntity t = new TeamEntity();
        t.setId("t-" + UUID.randomUUID().toString().substring(0, 6));
        t.setFestivalId(dataService.getActiveFestival().getId());
        t.setName(name);
        t.setDepartment(department);
        t.setLeaderUserId(leaderUserId);
        t.setDescription(description);
        TeamEntity saved = teamRepository.save(t);
        auditService.log("TEAM_CREATED", "Team", saved.getId(), "Created team " + name);
        return saved;
    }

    @Transactional
    public void addTeamMember(String teamId, String volunteerId) {
        if (!teamRepository.existsById(teamId)) throw new ResourceNotFoundException("Team not found: " + teamId);
        if (!volunteerRepository.existsById(volunteerId)) throw new ResourceNotFoundException("Volunteer not found: " + volunteerId);
        boolean exists = membershipRepository.findByTeamId(teamId).stream()
                .anyMatch(m -> m.getVolunteerId().equals(volunteerId));
        if (!exists) {
            TeamMembershipEntity m = new TeamMembershipEntity();
            m.setTeamId(teamId);
            m.setVolunteerId(volunteerId);
            membershipRepository.save(m);
        }
    }

    // ---- SHIFTS & REQUESTS ----
    public List<ShiftEntity> getShifts() {
        return shiftRepository.findByFestivalId(dataService.getActiveFestival().getId());
    }

    @Transactional
    public ShiftEntity createShift(ShiftEntity shift) {
        shift.setId("sh-" + UUID.randomUUID().toString().substring(0, 6));
        shift.setFestivalId(dataService.getActiveFestival().getId());
        return shiftRepository.save(shift);
    }

    public List<ShiftRequestEntity> getShiftRequests(String volunteerId) {
        return volunteerId != null ? shiftRequestRepository.findByVolunteerId(volunteerId) : shiftRequestRepository.findAll();
    }

    @Transactional
    public ShiftRequestEntity createShiftRequest(String shiftId, String volunteerId, String requestType, String reason) {
        if (!shiftRepository.existsById(shiftId)) throw new ResourceNotFoundException("Shift not found: " + shiftId);
        ShiftRequestEntity r = new ShiftRequestEntity();
        r.setId("sr-" + UUID.randomUUID().toString().substring(0, 6));
        r.setShiftId(shiftId);
        r.setVolunteerId(volunteerId);
        r.setRequestType(requestType);
        r.setReason(reason);
        r.setStatus("Pending");
        return shiftRequestRepository.save(r);
    }

    @Transactional
    public ShiftRequestEntity reviewShiftRequest(String requestId, String status, String reviewer) {
        ShiftRequestEntity r = shiftRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Shift request not found: " + requestId));
        r.setStatus(status);
        r.setReviewedBy(reviewer);
        auditService.log("SHIFT_REQUEST_" + status.toUpperCase(), "ShiftRequest", requestId, "Reviewed by " + reviewer);
        return shiftRequestRepository.save(r);
    }

    // ---- TASKS ----
    public List<Map<String, Object>> getTasks(String volunteerIdFilter) {
        String festId = dataService.getActiveFestival().getId();
        List<TaskEntity> tasks = taskRepository.findByFestivalId(festId);
        List<Map<String, Object>> out = new ArrayList<>();
        for (TaskEntity t : tasks) {
            List<String> assignees = taskAssignmentRepository.findByTaskId(t.getId()).stream()
                    .map(TaskAssignmentEntity::getVolunteerId).toList();
            if (volunteerIdFilter != null && !assignees.contains(volunteerIdFilter)) continue;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", t.getId());
            m.put("title", t.getTitle());
            m.put("description", t.getDescription());
            m.put("priority", t.getPriority());
            m.put("deadline", t.getDeadline());
            m.put("status", t.getStatus());
            m.put("teamId", t.getTeamId());
            m.put("activityId", t.getActivityId());
            m.put("completionProof", t.getCompletionProof());
            m.put("assigneeIds", assignees);
            out.add(m);
        }
        return out;
    }

    @Transactional
    public TaskEntity createTask(String title, String description, String priority, String deadline,
                                 String teamId, String activityId, List<String> assigneeIds, String createdBy) {
        TaskEntity t = new TaskEntity();
        t.setId("tk-" + UUID.randomUUID().toString().substring(0, 6));
        t.setFestivalId(dataService.getActiveFestival().getId());
        t.setTitle(title);
        t.setDescription(description);
        t.setPriority(priority != null ? priority : "Medium");
        t.setDeadline(deadline);
        t.setTeamId(teamId);
        t.setActivityId(activityId);
        t.setStatus("Pending");
        t.setCreatedBy(createdBy);
        TaskEntity saved = taskRepository.save(t);

        if (assigneeIds != null) {
            for (String vId : assigneeIds) {
                TaskAssignmentEntity ta = new TaskAssignmentEntity();
                ta.setTaskId(saved.getId());
                ta.setVolunteerId(vId);
                taskAssignmentRepository.save(ta);
            }
        }
        auditService.log("TASK_CREATED", "Task", saved.getId(), "Created task: " + title);
        liveEventService.broadcast("TASK", "New task created: " + title, Map.of("taskId", saved.getId()));
        return saved;
    }

    @Transactional
    public TaskEntity updateTaskStatus(String taskId, String status, String proof) {
        TaskEntity t = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        t.setStatus(status);
        if (proof != null && !proof.isBlank()) {
            t.setCompletionProof(proof);
        }
        TaskEntity saved = taskRepository.save(t);
        auditService.log("TASK_UPDATED", "Task", taskId, "Status -> " + status);
        liveEventService.broadcast("TASK", "Task '" + t.getTitle() + "' updated to " + status, Map.of("taskId", taskId, "status", status));
        return saved;
    }

    // ---- EMERGENCY REPLACEMENTS ----
    public List<EmergencyRequestEntity> getEmergencyRequests() {
        return emergencyRepository.findByFestivalIdOrderByCreatedAtDesc(dataService.getActiveFestival().getId());
    }

    public List<Map<String, Object>> suggestReplacements(String activityId, String excludedVolunteerId) {
        Set<String> alreadyAssigned = new HashSet<>();
        if (allocationService.hasLatestResult()) {
            for (AssignmentMappingDto a : allocationService.getLatestResult().assignments()) {
                alreadyAssigned.add(a.volunteerId());
            }
        }
        Map<String, CompatibilityCell> compatMap = new HashMap<>();
        for (CompatibilityCell c : dataService.getCompatibilityList()) {
            compatMap.put(c.getVolunteerId() + "::" + c.getActivityId(), c);
        }

        List<Map<String, Object>> candidates = new ArrayList<>();
        for (VolunteerEntity v : volunteerRepository.findByFestivalId(dataService.getActiveFestival().getId())) {
            if (v.getId().equals(excludedVolunteerId)) continue;
            if ("Unavailable".equalsIgnoreCase(v.getAvailability()) || "Absent".equalsIgnoreCase(v.getAttendanceStatus())) continue;
            CompatibilityCell c = compatMap.get(v.getId() + "::" + activityId);
            if (c != null && !c.isCompatible()) continue;

            boolean busy = alreadyAssigned.contains(v.getId());
            int score = c != null ? c.getScore() : 5;
            candidates.add(Map.of(
                    "volunteerId", v.getId(),
                    "volunteerName", v.getFullName(),
                    "experienceLevel", v.getExperienceLevel() != null ? v.getExperienceLevel() : "Intermediate",
                    "availability", v.getAvailability() != null ? v.getAvailability() : "Full Day",
                    "compatibilityScore", score,
                    "currentlyAssigned", busy
            ));
        }
        candidates.sort((a, b) -> {
            int cmpBusy = Boolean.compare((Boolean) a.get("currentlyAssigned"), (Boolean) b.get("currentlyAssigned"));
            if (cmpBusy != 0) return cmpBusy;
            return Integer.compare((Integer) b.get("compatibilityScore"), (Integer) a.get("compatibilityScore"));
        });
        return candidates;
    }

    @Transactional
    public EmergencyRequestEntity createEmergencyRequest(String volunteerId, String activityId, String reason, String requestedBy) {
        if (!volunteerRepository.existsById(volunteerId)) throw new ResourceNotFoundException("Volunteer not found: " + volunteerId);
        if (!activityRepository.existsById(activityId)) throw new ResourceNotFoundException("Activity not found: " + activityId);

        EmergencyRequestEntity er = new EmergencyRequestEntity();
        er.setId("em-" + UUID.randomUUID().toString().substring(0, 6));
        er.setFestivalId(dataService.getActiveFestival().getId());
        er.setAffectedVolunteerId(volunteerId);
        er.setActivityId(activityId);
        er.setReason(reason);
        er.setRequestedBy(requestedBy);
        er.setStatus("Pending");
        EmergencyRequestEntity saved = emergencyRepository.save(er);

        NotificationEntity n = new NotificationEntity();
        n.setId("notif-" + UUID.randomUUID().toString().substring(0, 6));
        n.setTargetRole("ROLE_ADMIN");
        n.setTitle("Emergency Replacement Needed");
        n.setMessage("Replacement requested for activity " + activityId + ": " + reason);
        n.setCategory("EMERGENCY");
        notificationRepository.save(n);

        auditService.log("EMERGENCY_REQUESTED", "EmergencyRequest", saved.getId(), reason);
        liveEventService.broadcast("EMERGENCY", "Emergency replacement requested", Map.of("requestId", saved.getId()));
        return saved;
    }

    @Transactional
    public EmergencyRequestEntity approveEmergencyReplacement(String requestId, String replacementVolunteerId, String approvedBy) {
        EmergencyRequestEntity er = emergencyRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Emergency request not found: " + requestId));
        if (!"Pending".equalsIgnoreCase(er.getStatus())) {
            throw new ValidationException("Emergency request already resolved: " + er.getStatus());
        }
        if (!volunteerRepository.existsById(replacementVolunteerId)) {
            throw new ResourceNotFoundException("Replacement volunteer not found: " + replacementVolunteerId);
        }
        // Mark original volunteer incompatible for this activity so Bitmask DP excludes them on recompute
        CompatibilityCell orig = dataService.getCompatibilityList().stream()
                .filter(c -> c.getVolunteerId().equals(er.getAffectedVolunteerId()) && c.getActivityId().equals(er.getActivityId()))
                .findFirst().orElse(new CompatibilityCell(er.getAffectedVolunteerId(), er.getActivityId(), 0, false));
        dataService.updateCompatibility(er.getAffectedVolunteerId(), er.getActivityId(), orig.getScore(), false);

        // Boost replacement compatibility if needed & recompute optimal allocation via Bitmask DP
        allocationService.solveCurrent();

        er.setReplacementVolunteerId(replacementVolunteerId);
        er.setApprovedBy(approvedBy);
        er.setStatus("Approved");
        er.setResolvedAt(Instant.now());
        EmergencyRequestEntity saved = emergencyRepository.save(er);

        auditService.log("EMERGENCY_APPROVED", "EmergencyRequest", requestId,
                "Replaced " + er.getAffectedVolunteerId() + " with " + replacementVolunteerId);
        liveEventService.broadcast("EMERGENCY", "Emergency replacement approved by " + approvedBy, Map.of("requestId", requestId));
        return saved;
    }

    // ---- VENUE MAP ----
    public List<VenueLocationEntity> getVenueLocations() {
        return venueRepository.findByFestivalId(dataService.getActiveFestival().getId());
    }

    @Transactional
    public VenueLocationEntity saveVenueLocation(VenueLocationEntity loc) {
        if (loc.getId() == null || loc.getId().isBlank()) {
            loc.setId("loc-" + UUID.randomUUID().toString().substring(0, 6));
        }
        loc.setFestivalId(dataService.getActiveFestival().getId());
        return venueRepository.save(loc);
    }

    @Transactional
    public void deleteVenueLocation(String id) {
        venueRepository.deleteById(id);
    }

    // ---- NOTIFICATIONS ----
    public List<NotificationEntity> getNotifications(String role, String userId) {
        return notificationRepository.findByTargetRoleOrUserIdOrderByCreatedAtDesc(role, userId);
    }

    @Transactional
    public NotificationEntity markNotificationRead(String id) {
        NotificationEntity n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        n.setRead(true);
        return notificationRepository.save(n);
    }
}
