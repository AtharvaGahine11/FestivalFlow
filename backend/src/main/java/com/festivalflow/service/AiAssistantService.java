package com.festivalflow.service;

import com.festivalflow.dto.AllocationResultDto;
import com.festivalflow.entity.ActivityEntity;
import com.festivalflow.entity.TaskEntity;
import com.festivalflow.entity.TeamEntity;
import com.festivalflow.entity.VolunteerEntity;
import com.festivalflow.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AiAssistantService {

    private final VolunteerRepository volunteerRepository;
    private final ActivityRepository activityRepository;
    private final TeamRepository teamRepository;
    private final TaskRepository taskRepository;
    private final ShiftRepository shiftRepository;
    private final AllocationService allocationService;
    private final FestivalDataService dataService;

    public AiAssistantService(
            VolunteerRepository volunteerRepository,
            ActivityRepository activityRepository,
            TeamRepository teamRepository,
            TaskRepository taskRepository,
            ShiftRepository shiftRepository,
            AllocationService allocationService,
            FestivalDataService dataService
    ) {
        this.volunteerRepository = volunteerRepository;
        this.activityRepository = activityRepository;
        this.teamRepository = teamRepository;
        this.taskRepository = taskRepository;
        this.shiftRepository = shiftRepository;
        this.allocationService = allocationService;
        this.dataService = dataService;
    }

    public Map<String, Object> answerQuery(String prompt, String role, String username) {
        String q = prompt != null ? prompt.toLowerCase() : "";
        String festId = dataService.getActiveFestival().getId();

        List<VolunteerEntity> vols = volunteerRepository.findByFestivalId(festId);
        List<ActivityEntity> acts = activityRepository.findByFestivalId(festId);
        List<TeamEntity> teams = teamRepository.findByFestivalId(festId);
        List<TaskEntity> tasks = taskRepository.findByFestivalId(festId);

        // Role-based access check: Volunteers do not receive private/admin-only operational summaries
        if ("ROLE_VOLUNTEER".equals(role) && (q.contains("phone") || q.contains("emergency contact") || q.contains("all volunteer"))) {
            return Map.of(
                    "answer", "For privacy reasons, volunteer directory and emergency contact details are restricted to Admins and Team Leaders.",
                    "dataSource", "Role-Based Access Guard",
                    "requiresConfirmation", false
            );
        }

        if (q.contains("available")) {
            long assigned = allocationService.hasLatestResult() ? allocationService.getLatestResult().assignedVolunteersCount() : 0;
            long avail = vols.size() - assigned;
            return Map.of(
                    "answer", String.format("There are %d registered volunteers in total. %d are currently assigned and %d remain available in the reserve pool.", vols.size(), assigned, avail),
                    "dataSource", "volunteers + allocation_runs",
                    "requiresConfirmation", false
            );
        }

        if (q.contains("checked in") || q.contains("absent") || q.contains("attendance")) {
            List<String> notPresent = vols.stream()
                    .filter(v -> !"Present".equalsIgnoreCase(v.getAttendanceStatus()))
                    .map(v -> v.getFullName() + " (" + v.getAttendanceStatus() + ")")
                    .toList();
            return Map.of(
                    "answer", notPresent.isEmpty()
                            ? "All " + vols.size() + " registered volunteers have checked in as Present."
                            : "Volunteers not yet marked Present: " + String.join(", ", notPresent) + ".",
                    "dataSource", "volunteers.attendance_status",
                    "requiresConfirmation", false
            );
        }

        if (q.contains("task") || q.contains("overdue")) {
            List<String> openTasks = tasks.stream()
                    .filter(t -> !"Completed".equalsIgnoreCase(t.getStatus()))
                    .map(t -> t.getTitle() + " [" + t.getStatus() + ", due " + t.getDeadline() + "]")
                    .toList();
            return Map.of(
                    "answer", openTasks.isEmpty()
                            ? "All festival tasks are completed!"
                            : openTasks.size() + " active/pending tasks: " + String.join("; ", openTasks),
                    "dataSource", "tasks",
                    "requiresConfirmation", false
            );
        }

        if (q.contains("need") || q.contains("unfilled") || q.contains("activit")) {
            if (!allocationService.hasLatestResult()) {
                return Map.of(
                        "answer", "No allocation has been run yet. There are " + acts.size() + " activity teams configured. Would you like to run Smart Allocation?",
                        "dataSource", "activities",
                        "requiresConfirmation", true
                );
            }
            AllocationResultDto res = allocationService.getLatestResult();
            return Map.of(
                    "answer", res.unfilledSlots().isEmpty()
                            ? "All " + res.totalSlots() + " activity teams are currently staffed!"
                            : "Activities still needing volunteers: " + String.join(", ", res.unfilledSlots()),
                    "dataSource", "allocation_runs",
                    "requiresConfirmation", false
            );
        }

        if (q.contains("shift") || q.contains("schedule")) {
            var shifts = shiftRepository.findByFestivalId(festId);
            List<String> list = shifts.stream()
                    .map(s -> s.getTitle() + " (" + s.getStartTime() + "-" + s.getEndTime() + ")")
                    .toList();
            return Map.of(
                    "answer", list.isEmpty() ? "No shifts scheduled yet." : "Scheduled shifts: " + String.join(" | ", list),
                    "dataSource", "shifts",
                    "requiresConfirmation", false
            );
        }

        // Default: Summarize festival status
        long present = vols.stream().filter(v -> "Present".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long pendingTasks = tasks.stream().filter(t -> !"Completed".equalsIgnoreCase(t.getStatus())).count();
        return Map.of(
                "answer", String.format(
                        "Festival Summary for %s: %d volunteers (%d present), %d teams, %d activities, and %d pending/active tasks.",
                        dataService.getActiveFestival().getName(), vols.size(), present, teams.size(), acts.size(), pendingTasks
                ),
                "dataSource", "Live PostgreSQL/JPA Repositories",
                "requiresConfirmation", false
        );
    }
}
