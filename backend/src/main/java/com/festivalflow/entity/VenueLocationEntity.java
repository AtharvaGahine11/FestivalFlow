package com.festivalflow.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "venue_locations")
public class VenueLocationEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(name = "x_coord", nullable = false)
    private double xCoord;

    @Column(name = "y_coord", nullable = false)
    private double yCoord;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private boolean verified = false;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getXCoord() { return xCoord; }
    public void setXCoord(double xCoord) { this.xCoord = xCoord; }
    public double getYCoord() { return yCoord; }
    public void setYCoord(double yCoord) { this.yCoord = yCoord; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
}
