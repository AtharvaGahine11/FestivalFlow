package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "allocation_runs")
public class AllocationRunEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "run_code", nullable = false, length = 80)
    private String runCode;

    @Column(nullable = false)
    private boolean feasible;

    @Column(name = "total_score")
    private Long totalScore;

    @Column(name = "greedy_score")
    private Long greedyScore;

    @Column(name = "theoretical_states", nullable = false)
    private long theoreticalStates;

    @Column(name = "reachable_states", nullable = false)
    private long reachableStates;

    @Column(name = "processed_states", nullable = false)
    private long processedStates;

    @Column(name = "execution_time_ns", nullable = false)
    private long executionTimeNs;

    @Column(name = "config_json", length = 2000)
    private String configJson;

    @Column(name = "is_demo", nullable = false)
    private boolean isDemo = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getRunCode() { return runCode; }
    public void setRunCode(String runCode) { this.runCode = runCode; }
    public boolean isFeasible() { return feasible; }
    public void setFeasible(boolean feasible) { this.feasible = feasible; }
    public Long getTotalScore() { return totalScore; }
    public void setTotalScore(Long totalScore) { this.totalScore = totalScore; }
    public Long getGreedyScore() { return greedyScore; }
    public void setGreedyScore(Long greedyScore) { this.greedyScore = greedyScore; }
    public long getTheoreticalStates() { return theoreticalStates; }
    public void setTheoreticalStates(long theoreticalStates) { this.theoreticalStates = theoreticalStates; }
    public long getReachableStates() { return reachableStates; }
    public void setReachableStates(long reachableStates) { this.reachableStates = reachableStates; }
    public long getProcessedStates() { return processedStates; }
    public void setProcessedStates(long processedStates) { this.processedStates = processedStates; }
    public long getExecutionTimeNs() { return executionTimeNs; }
    public void setExecutionTimeNs(long executionTimeNs) { this.executionTimeNs = executionTimeNs; }
    public String getConfigJson() { return configJson; }
    public void setConfigJson(String configJson) { this.configJson = configJson; }
    public boolean isDemo() { return isDemo; }
    public void setDemo(boolean demo) { isDemo = demo; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
