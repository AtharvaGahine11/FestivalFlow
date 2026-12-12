package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "attendance_records")
public class AttendanceRecordEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "volunteer_id", nullable = false, length = 64)
    private String volunteerId;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "shift_id", length = 64)
    private String shiftId;

    @Column(nullable = false, length = 40)
    private String status;

    @Column(name = "check_in_time")
    private Instant checkInTime;

    @Column(name = "check_out_time")
    private Instant checkOutTime;

    @Column(nullable = false, length = 40)
    private String method;

    @Column(name = "verified_by", length = 80)
    private String verifiedBy;

    @Column(length = 500)
    private String notes;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getShiftId() { return shiftId; }
    public void setShiftId(String shiftId) { this.shiftId = shiftId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCheckInTime() { return checkInTime; }
    public void setCheckInTime(Instant checkInTime) { this.checkInTime = checkInTime; }
    public Instant getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(Instant checkOutTime) { this.checkOutTime = checkOutTime; }
    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
