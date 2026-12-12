package com.festivalflow.controller;

import com.festivalflow.dto.CompatibilityUpdateRequest;
import com.festivalflow.model.CompatibilityCell;
import com.festivalflow.service.FestivalDataService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/compatibility")
public class CompatibilityController {

    private final FestivalDataService dataService;

    public CompatibilityController(FestivalDataService dataService) {
        this.dataService = dataService;
    }

    @GetMapping
    public List<CompatibilityCell> getCompatibilityMatrix() {
        return dataService.getCompatibilityList();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public CompatibilityCell updateCompatibility(@Valid @RequestBody CompatibilityUpdateRequest request) {
        return dataService.updateCompatibility(
                request.volunteerId(),
                request.activityId(),
                request.score(),
                request.compatible()
        );
    }
}
