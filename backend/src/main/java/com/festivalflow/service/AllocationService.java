package com.festivalflow.service;

import com.festivalflow.algorithm.BitmaskDpSolver;
import com.festivalflow.algorithm.GreedyBaselineSolver;
import com.festivalflow.dto.*;
import com.festivalflow.entity.AllocationRunEntity;
import com.festivalflow.entity.AssignmentEntity;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import com.festivalflow.repository.AllocationRunRepository;
import com.festivalflow.repository.AssignmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class AllocationService {

    private final FestivalDataService dataService;
    private final BitmaskDpSolver dpSolver;
    private final GreedyBaselineSolver greedySolver;
    private final AllocationRunRepository runRepository;
    private final AssignmentRepository assignmentRepository;
    private final LiveEventService liveEventService;
    private final AuditService auditService;

    private volatile AllocationResultDto latestResult;
    private final List<AllocationResultDto> runHistory = new CopyOnWriteArrayList<>();
    private volatile int simulatorStepIndex = 0;

    public AllocationService(
            FestivalDataService dataService,
            BitmaskDpSolver dpSolver,
            GreedyBaselineSolver greedySolver,
            AllocationRunRepository runRepository,
            AssignmentRepository assignmentRepository,
            LiveEventService liveEventService,
            AuditService auditService
    ) {
        this.dataService = dataService;
        this.dpSolver = dpSolver;
        this.greedySolver = greedySolver;
        this.runRepository = runRepository;
        this.assignmentRepository = assignmentRepository;
        this.liveEventService = liveEventService;
        this.auditService = auditService;
    }

    @Transactional
    public synchronized AllocationResultDto solveCurrent() {
        List<Volunteer> volunteers = dataService.getVolunteers();
        List<ActivitySlot> activities = dataService.getActivities();
        int[][] scores = dataService.buildScoreMatrix();
        boolean[][] compat = dataService.buildCompatibilityMatrix();
        AllocationConfig config = dataService.getConfig();

        String runId = "run-" + UUID.randomUUID().toString().substring(0, 8);
        String festId = dataService.getActiveFestival().getId();
        String festivalName = dataService.getActiveFestival().getName();

        AllocationResultDto rawResult = dpSolver.solve(runId, festivalName, volunteers, activities, scores, compat, config);
        GreedyComparisonDto greedy = greedySolver.solve(
                volunteers, activities, scores, compat, config, rawResult.totalScore(), rawResult.feasible()
        );

        AllocationResultDto complete = new AllocationResultDto(
                rawResult.runId(),
                rawResult.timestamp(),
                rawResult.festivalName(),
                rawResult.feasible(),
                rawResult.statusMessage(),
                rawResult.totalScore(),
                rawResult.totalVolunteers(),
                rawResult.totalSlots(),
                rawResult.assignedVolunteersCount(),
                rawResult.unassignedVolunteersCount(),
                rawResult.filledSlotsCount(),
                rawResult.unfilledSlotsCount(),
                rawResult.mandatorySlotsSatisfied(),
                rawResult.assignments(),
                rawResult.unassignedVolunteers(),
                rawResult.unfilledSlots(),
                rawResult.configUsed(),
                rawResult.statistics(),
                greedy,
                rawResult.optimalPath(),
                rawResult.dpTableCells(),
                rawResult.dpTableTruncated(),
                rawResult.traceEvents(),
                rawResult.totalTraceEventsGenerated(),
                rawResult.traceTruncated()
        );

        // Persist allocation run & assignments to SQL database
        AllocationRunEntity runEntity = new AllocationRunEntity();
        runEntity.setId(runId);
        runEntity.setFestivalId(festId);
        runEntity.setRunCode(runId);
        runEntity.setFeasible(complete.feasible());
        runEntity.setTotalScore(complete.totalScore());
        runEntity.setGreedyScore(greedy.totalScore());
        runEntity.setTheoreticalStates(complete.statistics().theoreticalStates());
        runEntity.setReachableStates(complete.statistics().reachableStates());
        runEntity.setProcessedStates(complete.statistics().processedStates());
        runEntity.setExecutionTimeNs(complete.statistics().executionTimeNs());
        runEntity.setDemo(true);
        runRepository.save(runEntity);

        for (AssignmentMappingDto a : complete.assignments()) {
            AssignmentEntity ae = new AssignmentEntity();
            ae.setId("asg-" + UUID.randomUUID().toString().substring(0, 8));
            ae.setAllocationRunId(runId);
            ae.setVolunteerId(a.volunteerId());
            ae.setActivityId(a.activityId());
            ae.setScore(a.score());
            ae.setStatus("Assigned");
            assignmentRepository.save(ae);
        }

        this.latestResult = complete;
        this.simulatorStepIndex = 0;
        runHistory.add(0, complete);
        if (runHistory.size() > 10) {
            runHistory.remove(runHistory.size() - 1);
        }

        auditService.log("ALLOCATION_SOLVED", "AllocationRun", runId,
                "Feasible=" + complete.feasible() + ", Score=" + complete.totalScore());
        liveEventService.broadcast("ALLOCATION", "New optimal volunteer roster generated (" +
                complete.assignedVolunteersCount() + " assigned)", Map.of("runId", runId, "feasible", complete.feasible()));

        return complete;
    }

    public AllocationResultDto getLatestResult() {
        if (latestResult == null) {
            throw new ResourceNotFoundException("No allocation has been executed yet. Run /api/allocation/solve first.");
        }
        return latestResult;
    }

    public boolean hasLatestResult() {
        return latestResult != null;
    }

    public void clearCachedResult() {
        this.latestResult = null;
        this.simulatorStepIndex = 0;
    }

    public List<AllocationResultDto> getRunHistory() {
        return List.copyOf(runHistory);
    }

    public Map<String, Object> stepSimulator(String action, Integer targetIndex) {
        if (latestResult == null) {
            solveCurrent();
        }
        List<DpTraceEventDto> events = latestResult.traceEvents();
        int total = events.size();

        if ("reset".equalsIgnoreCase(action)) {
            simulatorStepIndex = 0;
        } else if ("next".equalsIgnoreCase(action)) {
            if (simulatorStepIndex < total - 1) simulatorStepIndex++;
        } else if ("prev".equalsIgnoreCase(action)) {
            if (simulatorStepIndex > 0) simulatorStepIndex--;
        } else if ("jump".equalsIgnoreCase(action) && targetIndex != null) {
            simulatorStepIndex = Math.max(0, Math.min(total - 1, targetIndex));
        }

        Map<String, Object> state = new LinkedHashMap<>();
        state.put("currentStepIndex", simulatorStepIndex);
        state.put("totalSteps", total);
        state.put("currentEvent", total > 0 ? events.get(simulatorStepIndex) : null);
        state.put("runId", latestResult.runId());
        return state;
    }

    public Map<String, Object> resetSimulator() {
        simulatorStepIndex = 0;
        Map<String, Object> state = new LinkedHashMap<>();
        state.put("currentStepIndex", 0);
        state.put("totalSteps", latestResult != null ? latestResult.traceEvents().size() : 0);
        state.put("status", "reset");
        return state;
    }
}
