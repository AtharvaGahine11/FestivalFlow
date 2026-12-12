package com.festivalflow.controller;

import com.festivalflow.model.Festival;
import com.festivalflow.service.AllocationService;
import com.festivalflow.service.FestivalDataService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/festivals")
public class FestivalController {

    private final FestivalDataService dataService;
    private final AllocationService allocationService;

    public FestivalController(FestivalDataService dataService, AllocationService allocationService) {
        this.dataService = dataService;
        this.allocationService = allocationService;
    }

    @GetMapping
    public List<Festival> getFestivals() {
        return dataService.getFestivals();
    }

    @GetMapping("/active")
    public Festival getActiveFestival() {
        return dataService.getActiveFestival();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Festival> createFestival(@Valid @RequestBody Festival festival) {
        Festival created = dataService.addFestival(festival);
        allocationService.clearCachedResult();
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public Festival activateFestival(@PathVariable String id) {
        Festival activated = dataService.activateFestival(id);
        allocationService.clearCachedResult();
        return activated;
    }

    @PostMapping("/demo/reset")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> resetDemoData() {
        dataService.loadDemoData();
        allocationService.clearCachedResult();
        return Map.of("status", "Demo dataset reloaded");
    }
}
