package com.festivalflow.dto;

import java.util.List;

public record GreedyComparisonDto(
        boolean feasible,
        long totalScore,
        int assignedSlotsCount,
        List<AssignmentMappingDto> assignments,
        List<String> unassignedVolunteers,
        List<String> unfilledSlots,
        String explanation,
        long dpAdvantage
) {}
