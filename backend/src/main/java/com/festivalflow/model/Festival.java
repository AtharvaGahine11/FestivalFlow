package com.festivalflow.model;

import jakarta.validation.constraints.NotBlank;

public class Festival {
    private String id;

    @NotBlank(message = "Festival name is required")
    private String name;

    private String theme;
    private String date;
    private String location;
    private String description;

    public Festival() {}

    public Festival(String id, String name, String theme, String date, String location, String description) {
        this.id = id;
        this.name = name;
        this.theme = theme;
        this.date = date;
        this.location = location;
        this.description = description;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
