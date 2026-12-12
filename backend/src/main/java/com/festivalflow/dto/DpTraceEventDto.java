package com.festivalflow.dto;

public record DpTraceEventDto(
        int eventId,
        int volunteerIndex,
        String volunteerId,
        String volunteerName,
        int previousMask,
        String previousMaskBinary,
        int newMask,
        String newMaskBinary,
        int slotIndex,
        String slotName,
        Long previousScore,
        Integer edgeScore,
        Long candidateScore,
        Long existingTargetScore,
        String transitionType,
        String decision,
        boolean updated,
        String explanation
) {}
