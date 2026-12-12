package com.festivalflow.dto;

import com.festivalflow.model.AllocationConfig;
import java.util.List;

public record AllocationResultDto(
        String runId,
        String timestamp,
        String festivalName,
        boolean feasible,
        String statusMessage,
        Long totalScore,
        int totalVolunteers,
        int totalSlots,
        int assignedVolunteersCount,
        int unassignedVolunteersCount,
        int filledSlotsCount,
        int unfilledSlotsCount,
        boolean mandatorySlotsSatisfied,
        List<AssignmentMappingDto> assignments,
        List<String> unassignedVolunteers,
        List<String> unfilledSlots,
        AllocationConfig configUsed,
        AllocationStatisticsDto statistics,
        GreedyComparisonDto greedyComparison,
        List<OptimalPathStepDto> optimalPath,
        List<DpTableCellDto> dpTableCells,
        boolean dpTableTruncated,
        List<DpTraceEventDto> traceEvents,
        int totalTraceEventsGenerated,
        boolean traceTruncated
) {}
