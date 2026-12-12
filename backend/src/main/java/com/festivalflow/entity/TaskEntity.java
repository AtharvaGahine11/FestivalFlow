package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "tasks")
public class TaskEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "team_id", length = 64)
    private String teamId;

    @Column(name = "activity_id", length = 64)
    private String activityId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 40)
    private String priority = "Medium";

    @Column(length = 40)
    private String deadline;

    @Column(nullable = false, length = 40)
    private String status = "Pending";

    @Column(name = "attachment_url", length = 500)
    private String attachmentUrl;

    @Column(name = "completion_proof", length = 1000)
    private String completionProof;

    @Column(name = "created_by", length = 80)
    private String createdBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getTeamId() { return teamId; }
    public void setTeamId(String teamId) { this.teamId = teamId; }
    public String getActivityId() { return activityId; }
    public void setActivityId(String activityId) { this.activityId = activityId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }
    public String getCompletionProof() { return completionProof; }
    public void setCompletionProof(String completionProof) { this.completionProof = completionProof; }
    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
