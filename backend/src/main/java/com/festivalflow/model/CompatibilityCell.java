package com.festivalflow.model;

public class CompatibilityCell {
    private String volunteerId;
    private String activityId;
    private int score;
    private boolean compatible;

    public CompatibilityCell() {}

    public CompatibilityCell(String volunteerId, String activityId, int score, boolean compatible) {
        this.volunteerId = volunteerId;
        this.activityId = activityId;
        this.score = score;
        this.compatible = compatible;
    }

    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }

    public String getActivityId() { return activityId; }
    public void setActivityId(String activityId) { this.activityId = activityId; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public boolean isCompatible() { return compatible; }
    public void setCompatible(boolean compatible) { this.compatible = compatible; }
}
