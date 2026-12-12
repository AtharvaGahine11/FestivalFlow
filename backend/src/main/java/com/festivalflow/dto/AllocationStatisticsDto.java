package com.festivalflow.dto;

public record AllocationStatisticsDto(
        int volunteerCount,
        int slotCount,
        int totalMasks,
        long theoreticalStates,
        long reachableStates,
        long processedStates,
        long validTransitions,
        long skippedTransitions,
        long assignmentTransitions,
        long rejectedTransitions,
        long executionTimeNs,
        double executionTimeMs,
        long estimatedMemoryBytes,
        String complexityModel,
        String timeComplexityFormula,
        String spaceComplexityFormula
) {}
