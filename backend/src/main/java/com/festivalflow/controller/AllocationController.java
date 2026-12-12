package com.festivalflow.controller;

import com.festivalflow.dto.*;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.service.AllocationService;
import com.festivalflow.service.ComplexityAnalysisService;
import com.festivalflow.service.FestivalDataService;
import com.festivalflow.service.TestLabService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AllocationController {

    private final FestivalDataService dataService;
    private final AllocationService allocationService;
    private final ComplexityAnalysisService complexityService;
    private final TestLabService testLabService;

    public AllocationController(
            FestivalDataService dataService,
            AllocationService allocationService,
            ComplexityAnalysisService complexityService,
            TestLabService testLabService
    ) {
        this.dataService = dataService;
        this.allocationService = allocationService;
        this.complexityService = complexityService;
        this.testLabService = testLabService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "application", "FestivalFlow Bitmask DP Engine",
                "javaVersion", System.getProperty("java.version"),
                "timestamp", Instant.now().toString()
        );
    }

    @GetMapping("/allocation/config")
    public AllocationConfig getConfig() {
        return dataService.getConfig();
    }

    @PostMapping("/allocation/configure")
    @PreAuthorize("hasRole('ADMIN')")
    public AllocationConfig configure(@Valid @RequestBody AllocationConfig config) {
        dataService.setConfig(config);
        return dataService.getConfig();
    }

    @PostMapping("/allocation/solve")
    @PreAuthorize("hasRole('ADMIN')")
    public AllocationResultDto solve() {
        return allocationService.solveCurrent();
    }

    @GetMapping("/allocation/result")
    public AllocationResultDto getResult() {
        return allocationService.getLatestResult();
    }

    @GetMapping("/allocation/history")
    public List<AllocationResultDto> getHistory() {
        return allocationService.getRunHistory();
    }

    @GetMapping("/allocation/trace")
    public Map<String, Object> getTrace() {
        AllocationResultDto res = allocationService.getLatestResult();
        return Map.of(
                "runId", res.runId(),
                "totalTraceEventsGenerated", res.totalTraceEventsGenerated(),
                "traceTruncated", res.traceTruncated(),
                "events", res.traceEvents()
        );
    }

    @GetMapping("/allocation/statistics")
    public AllocationStatisticsDto getStatistics() {
        return allocationService.getLatestResult().statistics();
    }

    @PostMapping("/allocation/step")
    public Map<String, Object> step(@RequestBody(required = false) Map<String, Object> body) {
        String action = body != null && body.get("action") != null ? body.get("action").toString() : "next";
        Integer targetIndex = body != null && body.get("index") instanceof Number n ? n.intValue() : null;
        return allocationService.stepSimulator(action, targetIndex);
    }

    @PostMapping("/allocation/reset")
    public Map<String, Object> resetSimulator() {
        return allocationService.resetSimulator();
    }

    @GetMapping("/analysis/complexity")
    public ComplexityAnalysisDto getComplexity(
            @RequestParam(required = false) Integer v,
            @RequestParam(required = false) Integer s,
            @RequestParam(required = false) Integer cap
    ) {
        return complexityService.analyze(v, s, cap);
    }

    @GetMapping("/tests/run-all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TestScenarioResultDto> runAllTests() {
        return testLabService.runAllScenarios();
    }

    @PostMapping("/tests/run/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public TestScenarioResultDto runSingleTest(@PathVariable String id) {
        return testLabService.runScenario(id);
    }
}
