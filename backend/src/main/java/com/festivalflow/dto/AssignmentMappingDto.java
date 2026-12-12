package com.festivalflow.dto;

public record AssignmentMappingDto(
        String volunteerId,
        String volunteerName,
        String activityId,
        String activityName,
        int score,
        boolean mandatory,
        int priority,
        String status
) {}
