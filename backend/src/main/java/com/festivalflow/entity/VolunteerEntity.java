package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "volunteers")
public class VolunteerEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "user_id", length = 64)
    private String userId;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "full_name", nullable = false, length = 160)
    private String fullName;

    @Column(length = 160)
    private String email;

    @Column(length = 40)
    private String phone;

    @Column(length = 120)
    private String department;

    @Column(length = 1000)
    private String skills;

    @Column(name = "experience_level", length = 40)
    private String experienceLevel;

    @Column(name = "preferred_activities", length = 1000)
    private String preferredActivities;

    @Column(length = 80)
    private String availability;

    @Column(name = "emergency_contact", length = 200)
    private String emergencyContact;

    @Column(name = "account_status", nullable = false, length = 40)
    private String accountStatus = "Active";

    @Column(name = "attendance_status", nullable = false, length = 40)
    private String attendanceStatus = "Pending";

    @Column(name = "role_title", length = 120)
    private String roleTitle = "Festival Volunteer";

    @Column(name = "team_name", length = 120)
    private String teamName;

    @Column(length = 1000)
    private String notes;

    @Column(name = "is_demo", nullable = false)
    private boolean isDemo = false;

    @Column(name = "registered_at", nullable = false)
    private Instant registeredAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
    public String getPreferredActivities() { return preferredActivities; }
    public void setPreferredActivities(String preferredActivities) { this.preferredActivities = preferredActivities; }
    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }
    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
    public String getAccountStatus() { return accountStatus; }
    public void setAccountStatus(String accountStatus) { this.accountStatus = accountStatus; }
    public String getAttendanceStatus() { return attendanceStatus; }
    public void setAttendanceStatus(String attendanceStatus) { this.attendanceStatus = attendanceStatus; }
    public String getRoleTitle() { return roleTitle; }
    public void setRoleTitle(String roleTitle) { this.roleTitle = roleTitle; }
    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public boolean isDemo() { return isDemo; }
    public void setDemo(boolean demo) { isDemo = demo; }
    public Instant getRegisteredAt() { return registeredAt; }
    public void setRegisteredAt(Instant registeredAt) { this.registeredAt = registeredAt; }
}
