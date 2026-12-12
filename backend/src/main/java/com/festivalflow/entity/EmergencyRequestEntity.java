package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "emergency_requests")
public class EmergencyRequestEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "assignment_id", length = 64)
    private String assignmentId;

    @Column(name = "affected_volunteer_id", nullable = false, length = 64)
    private String affectedVolunteerId;

    @Column(name = "activity_id", nullable = false, length = 64)
    private String activityId;

    @Column(name = "requested_by", nullable = false, length = 80)
    private String requestedBy;

    @Column(nullable = false, length = 500)
    private String reason;

    @Column(nullable = false, length = 40)
    private String status = "Pending";

    @Column(name = "replacement_volunteer_id", length = 64)
    private String replacementVolunteerId;

    @Column(name = "approved_by", length = 80)
    private String approvedBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getAssignmentId() { return assignmentId; }
    public void setAssignmentId(String assignmentId) { this.assignmentId = assignmentId; }
    public String getAffectedVolunteerId() { return affectedVolunteerId; }
    public void setAffectedVolunteerId(String affectedVolunteerId) { this.affectedVolunteerId = affectedVolunteerId; }
    public String getActivityId() { return activityId; }
    public void setActivityId(String activityId) { this.activityId = activityId; }
    public String getRequestedBy() { return requestedBy; }
    public void setRequestedBy(String requestedBy) { this.requestedBy = requestedBy; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getReplacementVolunteerId() { return replacementVolunteerId; }
    public void setReplacementVolunteerId(String replacementVolunteerId) { this.replacementVolunteerId = replacementVolunteerId; }
    public String getApprovedBy() { return approvedBy; }
    public void setApprovedBy(String approvedBy) { this.approvedBy = approvedBy; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
}
