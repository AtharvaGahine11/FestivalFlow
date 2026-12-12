package com.festivalflow.dto;

public record DpTableCellDto(
        int volunteerIndex,
        int mask,
        String maskBinary,
        Long score,
        boolean reachable,
        int parentMask,
        String parentMaskBinary,
        int chosenSlotsMask,
        String actionLabel
) {}
