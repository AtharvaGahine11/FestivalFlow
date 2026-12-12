package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "assignments")
public class AssignmentEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "allocation_run_id", nullable = false, length = 64)
    private String allocationRunId;

    @Column(name = "volunteer_id", nullable = false, length = 64)
    private String volunteerId;

    @Column(name = "activity_id", nullable = false, length = 64)
    private String activityId;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false, length = 40)
    private String status = "Assigned";

    @Column(name = "assigned_at", nullable = false)
    private Instant assignedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getAllocationRunId() { return allocationRunId; }
    public void setAllocationRunId(String allocationRunId) { this.allocationRunId = allocationRunId; }
    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }
    public String getActivityId() { return activityId; }
    public void setActivityId(String activityId) { this.activityId = activityId; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getAssignedAt() { return assignedAt; }
    public void setAssignedAt(Instant assignedAt) { this.assignedAt = assignedAt; }
}
