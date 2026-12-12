package com.festivalflow.dto;

import java.util.List;

public record OptimalPathStepDto(
        int volunteerIndex,
        String volunteerName,
        int mask,
        String maskBinary,
        long score,
        String action,
        List<String> assignedActivityNames,
        int edgeScore
) {}
