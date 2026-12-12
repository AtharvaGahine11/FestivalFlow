package com.festivalflow.model;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.util.ArrayList;
import java.util.List;

public class ActivitySlot {
    private String id;

    @NotBlank(message = "Activity name is required")
    private String name;

    private String description;
    private List<String> requiredSkills = new ArrayList<>();

    @Min(value = 1, message = "Priority must be at least 1")
    private int priority = 1;

    private boolean mandatory = true;
    private String timeSlot;
    private String location;

    public ActivitySlot() {}

    public ActivitySlot(String id, String name, String description, List<String> requiredSkills,
                        int priority, boolean mandatory, String timeSlot, String location) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.requiredSkills = requiredSkills != null ? new ArrayList<>(requiredSkills) : new ArrayList<>();
        this.priority = priority;
        this.mandatory = mandatory;
        this.timeSlot = timeSlot;
        this.location = location;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<String> getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(List<String> requiredSkills) {
        this.requiredSkills = requiredSkills != null ? requiredSkills : new ArrayList<>();
    }

    public int getPriority() { return priority; }
    public void setPriority(int priority) { this.priority = priority; }

    public boolean isMandatory() { return mandatory; }
    public void setMandatory(boolean mandatory) { this.mandatory = mandatory; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}
