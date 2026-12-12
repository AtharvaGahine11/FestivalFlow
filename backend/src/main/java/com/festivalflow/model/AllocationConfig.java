package com.festivalflow.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public class AllocationConfig {
    public enum MandatoryPolicy {
        RESPECT_ACTIVITY_FLAGS,
        ALL_MANDATORY,
        ALL_OPTIONAL
    }

    public enum TieBreakingPolicy {
        PREFER_MORE_SLOTS_FILLED,
        PREFER_HIGHER_PRIORITY_SLOTS,
        FIRST_FOUND
    }

    private MandatoryPolicy mandatoryPolicy = MandatoryPolicy.RESPECT_ACTIVITY_FLAGS;

    @Min(value = 1, message = "maxSlotsPerVolunteer must be at least 1")
    @Max(value = 12, message = "maxSlotsPerVolunteer cannot exceed 12")
    private int maxSlotsPerVolunteer = 1;

    private TieBreakingPolicy tieBreakingPolicy = TieBreakingPolicy.PREFER_MORE_SLOTS_FILLED;
    private boolean includeTrace = true;

    @Min(value = 100, message = "maxTraceEvents must be at least 100")
    @Max(value = 20000, message = "maxTraceEvents cannot exceed 20000")
    private int maxTraceEvents = 2500;

    private boolean showUnassignedVolunteers = true;
    private int minScore = -10;
    private int maxScore = 10;

    public AllocationConfig() {}

    public MandatoryPolicy getMandatoryPolicy() { return mandatoryPolicy; }
    public void setMandatoryPolicy(MandatoryPolicy mandatoryPolicy) {
        if (mandatoryPolicy != null) this.mandatoryPolicy = mandatoryPolicy;
    }

    public int getMaxSlotsPerVolunteer() { return maxSlotsPerVolunteer; }
    public void setMaxSlotsPerVolunteer(int maxSlotsPerVolunteer) { this.maxSlotsPerVolunteer = maxSlotsPerVolunteer; }

    public TieBreakingPolicy getTieBreakingPolicy() { return tieBreakingPolicy; }
    public void setTieBreakingPolicy(TieBreakingPolicy tieBreakingPolicy) {
        if (tieBreakingPolicy != null) this.tieBreakingPolicy = tieBreakingPolicy;
    }

    public boolean isIncludeTrace() { return includeTrace; }
    public void setIncludeTrace(boolean includeTrace) { this.includeTrace = includeTrace; }

    public int getMaxTraceEvents() { return maxTraceEvents; }
    public void setMaxTraceEvents(int maxTraceEvents) { this.maxTraceEvents = maxTraceEvents; }

    public boolean isShowUnassignedVolunteers() { return showUnassignedVolunteers; }
    public void setShowUnassignedVolunteers(boolean showUnassignedVolunteers) {
        this.showUnassignedVolunteers = showUnassignedVolunteers;
    }

    public int getMinScore() { return minScore; }
    public void setMinScore(int minScore) { this.minScore = minScore; }

    public int getMaxScore() { return maxScore; }
    public void setMaxScore(int maxScore) { this.maxScore = maxScore; }
}
