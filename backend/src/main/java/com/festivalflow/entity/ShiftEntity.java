package com.festivalflow.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "shifts")
public class ShiftEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "activity_id", length = 64)
    private String activityId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(name = "shift_type", nullable = false, length = 40)
    private String shiftType;

    @Column(name = "shift_date", nullable = false, length = 40)
    private String shiftDate;

    @Column(name = "start_time", nullable = false, length = 40)
    private String startTime;

    @Column(name = "end_time", nullable = false, length = 40)
    private String endTime;

    @Column(nullable = false)
    private int capacity = 1;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getActivityId() { return activityId; }
    public void setActivityId(String activityId) { this.activityId = activityId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getShiftType() { return shiftType; }
    public void setShiftType(String shiftType) { this.shiftType = shiftType; }
    public String getShiftDate() { return shiftDate; }
    public void setShiftDate(String shiftDate) { this.shiftDate = shiftDate; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
}
