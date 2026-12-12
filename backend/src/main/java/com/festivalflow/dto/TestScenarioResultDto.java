package com.festivalflow.dto;

public record TestScenarioResultDto(
        String id,
        String name,
        String category,
        String inputSummary,
        String expectedResult,
        String actualResult,
        boolean passed,
        boolean bruteForceVerified,
        Long dpScore,
        Long bruteForceScore,
        long executionTimeNs,
        long reachableStates,
        String explanation
) {}
