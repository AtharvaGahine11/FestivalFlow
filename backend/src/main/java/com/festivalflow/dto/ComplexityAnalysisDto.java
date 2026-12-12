package com.festivalflow.dto;

import java.util.List;

public record ComplexityAnalysisDto(
        int currentVolunteers,
        int currentSlots,
        int maxSlotsPerVolunteer,
        long theoreticalStateSpace,
        long theoreticalTransitions,
        long estimatedMemoryBytes,
        String timeComplexityFormula,
        String spaceComplexityFormula,
        String generalizedNote,
        AllocationStatisticsDto latestMeasuredStats,
        List<ComplexityCurvePoint> growthCurve
) {
    public record ComplexityCurvePoint(
            int slots,
            long states,
            long transitions,
            long estimatedBytes
    ) {}
}
