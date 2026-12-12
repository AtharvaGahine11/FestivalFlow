package com.festivalflow.model;

import jakarta.validation.constraints.NotBlank;
import java.util.ArrayList;
import java.util.List;

public class Volunteer {
    private String id;

    @NotBlank(message = "Volunteer name is required")
    private String name;

    private String email;
    private List<String> skills = new ArrayList<>();
    private String experienceLevel;
    private List<String> preferredActivities = new ArrayList<>();
    private String availability;
    private String attendanceStatus = "Present";
    private String volunteerStatus = "Active";
    private String phone;
    private String department;
    private String roleTitle = "Festival Volunteer";
    private String teamName;
    private boolean demoData;
    private String registeredAt;
    private String notes;

    public Volunteer() {}

    public Volunteer(String id, String name, String email, List<String> skills,
                     String experienceLevel, List<String> preferredActivities,
                     String availability, String notes) {
        this(id, name, email, skills, experienceLevel, preferredActivities, availability, "Present", "Active", notes);
    }

    public Volunteer(String id, String name, String email, List<String> skills,
                     String experienceLevel, List<String> preferredActivities,
                     String availability, String attendanceStatus, String volunteerStatus, String notes) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.skills = skills != null ? new ArrayList<>(skills) : new ArrayList<>();
        this.experienceLevel = experienceLevel;
        this.preferredActivities = preferredActivities != null ? new ArrayList<>(preferredActivities) : new ArrayList<>();
        this.availability = availability;
        this.attendanceStatus = attendanceStatus != null ? attendanceStatus : "Present";
        this.volunteerStatus = volunteerStatus != null ? volunteerStatus : "Active";
        this.notes = notes;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills != null ? skills : new ArrayList<>(); }

    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }

    public List<String> getPreferredActivities() { return preferredActivities; }
    public void setPreferredActivities(List<String> preferredActivities) {
        this.preferredActivities = preferredActivities != null ? preferredActivities : new ArrayList<>();
    }

    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }

    public String getAttendanceStatus() { return attendanceStatus; }
    public void setAttendanceStatus(String attendanceStatus) { this.attendanceStatus = attendanceStatus; }

    public String getVolunteerStatus() { return volunteerStatus; }
    public void setVolunteerStatus(String volunteerStatus) { this.volunteerStatus = volunteerStatus; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getRoleTitle() { return roleTitle; }
    public void setRoleTitle(String roleTitle) { this.roleTitle = roleTitle; }

    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }

    public boolean isDemoData() { return demoData; }
    public void setDemoData(boolean demoData) { this.demoData = demoData; }

    public String getRegisteredAt() { return registeredAt; }
    public void setRegisteredAt(String registeredAt) { this.registeredAt = registeredAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
