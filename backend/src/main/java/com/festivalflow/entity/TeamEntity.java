package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "teams")
public class TeamEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 120)
    private String department;

    @Column(name = "leader_user_id", length = 64)
    private String leaderUserId;

    @Column(length = 500)
    private String description;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getLeaderUserId() { return leaderUserId; }
    public void setLeaderUserId(String leaderUserId) { this.leaderUserId = leaderUserId; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
