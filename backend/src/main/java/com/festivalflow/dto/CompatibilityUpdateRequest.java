package com.festivalflow.dto;

import jakarta.validation.constraints.NotBlank;

public record CompatibilityUpdateRequest(
        @NotBlank(message = "volunteerId is required") String volunteerId,
        @NotBlank(message = "activityId is required") String activityId,
        int score,
        boolean compatible
) {}
