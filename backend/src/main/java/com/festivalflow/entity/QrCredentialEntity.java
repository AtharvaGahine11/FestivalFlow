package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "qr_credentials")
public class QrCredentialEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "volunteer_id", nullable = false, length = 64)
    private String volunteerId;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(nullable = false, unique = true, length = 160)
    private String token;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "issued_at", nullable = false)
    private Instant issuedAt = Instant.now();

    @Column(name = "revoked_at")
    private Instant revokedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getIssuedAt() { return issuedAt; }
    public void setIssuedAt(Instant issuedAt) { this.issuedAt = issuedAt; }
    public Instant getRevokedAt() { return revokedAt; }
    public void setRevokedAt(Instant revokedAt) { this.revokedAt = revokedAt; }
}
