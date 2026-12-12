package com.festivalflow.controller;

import com.festivalflow.model.ActivitySlot;
import com.festivalflow.service.FestivalDataService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final FestivalDataService dataService;

    public ActivityController(FestivalDataService dataService) {
        this.dataService = dataService;
    }

    @GetMapping
    public List<ActivitySlot> getActivities() {
        return dataService.getActivities();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ActivitySlot> addActivity(@Valid @RequestBody ActivitySlot activity) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dataService.addActivity(activity));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ActivitySlot updateActivity(@PathVariable String id, @Valid @RequestBody ActivitySlot activity) {
        return dataService.updateActivity(id, activity);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteActivity(@PathVariable String id) {
        dataService.deleteActivity(id);
    }
}
