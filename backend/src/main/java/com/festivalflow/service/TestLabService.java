package com.festivalflow.service;

import com.festivalflow.algorithm.BitmaskDpSolver;
import com.festivalflow.algorithm.BruteForceReferenceSolver;
import com.festivalflow.dto.AllocationResultDto;
import com.festivalflow.dto.TestScenarioResultDto;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TestLabService {

    private final BitmaskDpSolver dpSolver;
    private final BruteForceReferenceSolver bruteForceSolver;

    public TestLabService(BitmaskDpSolver dpSolver, BruteForceReferenceSolver bruteForceSolver) {
        this.dpSolver = dpSolver;
        this.bruteForceSolver = bruteForceSolver;
    }

    public List<TestScenarioResultDto> runAllScenarios() {
        List<String> ids = List.of(
                "T01", "T02", "T03", "T04", "T05", "T06",
                "T07", "T08", "T09", "T10", "T11", "T12",
                "T13", "T14", "T15", "T16", "T17", "T18"
        );
        List<TestScenarioResultDto> results = new ArrayList<>();
        for (String id : ids) {
            results.add(runScenario(id));
        }
        return results;
    }

    public TestScenarioResultDto runScenario(String id) {
        return switch (id) {
            case "T01" -> eval("T01", "Normal Allocation (3x3)", "Standard",
                    3, 3,
                    new int[][]{{9, 7, 8}, {8, 9, 6}, {7, 8, 10}},
                    allTrue(3, 3), true, true, 1,
                    28L, true, true,
                    "Atharva->Reg(9), Rahul->Stage(9), Priya->Photo(10) = 28.");

            case "T02" -> eval("T02", "Competing Compatibility Scores", "Optimality",
                    2, 2,
                    new int[][]{{10, 9}, {9, 1}},
                    allTrue(2, 2), true, true, 1,
                    18L, true, true,
                    "Greedy picks (0,0)=10 + (1,1)=1 = 11. Bitmask DP picks (0,1)=9 + (1,0)=9 = 18.");

            case "T03" -> eval("T03", "Equal Scores", "Tie-Breaking",
                    3, 3,
                    new int[][]{{5, 5, 5}, {5, 5, 5}, {5, 5, 5}},
                    allTrue(3, 3), true, true, 1,
                    15L, true, true,
                    "All pairings have score 5; optimal total across 3 slots is 15.");

            case "T04" -> eval("T04", "Incompatible Pair Restriction", "Constraints",
                    2, 2,
                    new int[][]{{10, 4}, {3, 8}},
                    new boolean[][]{{false, true}, {true, true}}, true, true, 1,
                    7L, true, true,
                    "(0,0) has score 10 but is incompatible; DP must choose (0,1)=4 + (1,0)=3 = 7.");

            case "T05" -> eval("T05", "More Volunteers Than Slots (4V x 2S)", "Asymmetric",
                    4, 2,
                    new int[][]{{4, 5}, {9, 3}, {2, 8}, {6, 6}},
                    allTrue(4, 2), true, true, 1,
                    17L, true, true,
                    "Best 2 volunteers (v1->slot0:9, v2->slot1:8) are selected; 2 volunteers stay unassigned.");

            case "T06" -> eval("T06", "More Slots Than Volunteers (2V x 4S Optional)", "Asymmetric",
                    2, 4,
                    new int[][]{{8, 4, 3, 2}, {5, 9, 6, 1}},
                    allTrue(2, 4), false, true, 1,
                    17L, true, true,
                    "Optional slots allow 2 volunteers to fill highest-value slots (8+9=17); 2 slots unfilled.");

            case "T07" -> eval("T07", "Empty Volunteers (0V x 2S Mandatory)", "Boundary",
                    0, 2,
                    new int[0][2],
                    new boolean[0][2], true, true, 1,
                    null, false, true,
                    "No volunteers available to cover 2 mandatory slots -> infeasible.");

            case "T08" -> eval("T08", "Empty Slots (3V x 0S)", "Boundary",
                    3, 0,
                    new int[3][0],
                    new boolean[3][0], true, true, 1,
                    0L, true, true,
                    "0 activity slots means mask 000..0 is trivially satisfied with score 0.");

            case "T09" -> eval("T09", "Single Volunteer & Single Slot (1V x 1S)", "Boundary",
                    1, 1,
                    new int[][]{{7}},
                    allTrue(1, 1), true, true, 1,
                    7L, true, true,
                    "Minimal non-trivial 1x1 assignment yields score 7.");

            case "T10" -> eval("T10", "Impossible Mandatory Allocation", "Infeasible",
                    2, 3,
                    new int[][]{{9, 8, 7}, {6, 5, 4}},
                    allTrue(2, 3), true, true, 1,
                    null, false, true,
                    "3 mandatory slots but only 2 volunteers with 1-slot capacity -> impossible.");

            case "T11" -> eval("T11", "Optional Unfilled Slots with Negative Scores", "Policy",
                    2, 2,
                    new int[][]{{8, -5}, {-3, -2}},
                    allTrue(2, 2), false, true, 1,
                    8L, true, true,
                    "When slots are optional, DP skips negative-score assignments and keeps total score 8.");

            case "T12" -> eval("T12", "All Negative Scores (Mandatory)", "Edge-Case",
                    2, 2,
                    new int[][]{{-2, -5}, {-4, -3}},
                    allTrue(2, 2), true, true, 1,
                    -5L, true, true,
                    "Mandatory slots force assignment even with negative scores: (-2) + (-3) = -5 (tests NEG_INF handling).");

            case "T13" -> eval("T13", "All Zero Scores", "Edge-Case",
                    3, 3,
                    new int[][]{{0, 0, 0}, {0, 0, 0}, {0, 0, 0}},
                    allTrue(3, 3), true, true, 1,
                    0L, true, true,
                    "Valid assignment with all-zero compatibility matrix produces feasible score 0.");

            case "T14" -> eval("T14", "All Assignments Incompatible", "Infeasible",
                    3, 3,
                    new int[][]{{9, 9, 9}, {9, 9, 9}, {9, 9, 9}},
                    new boolean[3][3], true, true, 1,
                    null, false, true,
                    "All compatibility flags false -> no mandatory slot can be filled -> infeasible.");

            case "T15" -> eval("T15", "Large Valid Input (12V x 12S)", "Scale",
                    12, 12,
                    buildDiagonalBoostMatrix(12, 12),
                    allTrue(12, 12), true, false, 1,
                    120L, true, false,
                    "12 volunteers x 12 slots (4,096 masks, 53,248 states) solved in milliseconds.");

            case "T16" -> evalInvalidSlotLimit();

            case "T17" -> eval("T17", "Multiple Optimal Solutions", "Tie-Breaking",
                    2, 2,
                    new int[][]{{10, 5}, {10, 5}},
                    allTrue(2, 2), true, true, 1,
                    15L, true, true,
                    "Both (v0->s0, v1->s1) and (v0->s1, v1->s0) achieve optimal score 15.");

            case "T18" -> eval("T18", "Multi-Slot Capacity (2V x 4S, cap=2)", "Generalized",
                    2, 4,
                    new int[][]{{9, 8, 2, 1}, {3, 4, 10, 7}},
                    allTrue(2, 4), true, true, 2,
                    34L, true, true,
                    "With maxSlotsPerVolunteer=2, v0 takes {s0,s1}=17 and v1 takes {s2,s3}=17 -> total 34.");

            default -> throw new ValidationException("Unknown test scenario ID: " + id);
        };
    }

    private TestScenarioResultDto eval(
            String id, String name, String category,
            int V, int S, int[][] scores, boolean[][] compat,
            boolean allMandatory, boolean includeTrace, int maxCap,
            Long expectedScore, boolean expectedFeasible, boolean verifyBruteForce,
            String explanation
    ) {
        List<Volunteer> vols = new ArrayList<>();
        for (int i = 0; i < V; i++) {
            vols.add(new Volunteer("tv" + i, "Vol-" + (i + 1), "", List.of(), "Intermediate", List.of(), "Full", ""));
        }
        List<ActivitySlot> slots = new ArrayList<>();
        for (int j = 0; j < S; j++) {
            slots.add(new ActivitySlot("ta" + j, "Slot-" + (j + 1), "", List.of(), 5, allMandatory, "09:00", "Main"));
        }

        AllocationConfig cfg = new AllocationConfig();
        cfg.setMandatoryPolicy(allMandatory
                ? AllocationConfig.MandatoryPolicy.ALL_MANDATORY
                : AllocationConfig.MandatoryPolicy.ALL_OPTIONAL);
        cfg.setMaxSlotsPerVolunteer(maxCap);
        cfg.setIncludeTrace(includeTrace);
        cfg.setMaxTraceEvents(500);

        AllocationResultDto res = dpSolver.solve("test-" + id, "Test-" + id, vols, slots, scores, compat, cfg);

        boolean bfVerified = false;
        Long bfScore = null;
        if (verifyBruteForce) {
            BruteForceReferenceSolver.BruteForceResult bf = bruteForceSolver.solve(vols, slots, scores, compat, cfg);
            bfScore = bf.feasible() ? bf.bestScore() : null;
            bfVerified = (bf.feasible() == res.feasible()) &&
                    (!bf.feasible() || bf.bestScore() == res.totalScore());
        }

        boolean scoreMatch = (expectedFeasible == res.feasible()) &&
                (!expectedFeasible || expectedScore.equals(res.totalScore()));
        boolean passed = scoreMatch && (!verifyBruteForce || bfVerified);

        String actualStr = res.feasible()
                ? "Feasible | Score = " + res.totalScore()
                : "Infeasible (Mandatory constraints unsatisfied)";
        String expectedStr = expectedFeasible
                ? "Feasible | Score = " + expectedScore
                : "Infeasible";

        return new TestScenarioResultDto(
                id, name, category,
                V + " Volunteers x " + S + " Slots (cap=" + maxCap + ", " + (allMandatory ? "Mandatory" : "Optional") + ")",
                expectedStr, actualStr, passed, bfVerified,
                res.totalScore(), bfScore,
                res.statistics().executionTimeNs(),
                res.statistics().reachableStates(),
                explanation
        );
    }

    private TestScenarioResultDto evalInvalidSlotLimit() {
        List<Volunteer> vols = List.of(new Volunteer("v1", "V1", "", List.of(), "Junior", List.of(), "Full", ""));
        List<ActivitySlot> slots = new ArrayList<>();
        for (int j = 0; j < 21; j++) {
            slots.add(new ActivitySlot("a" + j, "S" + j, "", List.of(), 1, false, "09:00", "Campus"));
        }
        AllocationConfig cfg = new AllocationConfig();
        cfg.setIncludeTrace(false);
        boolean caught = false;
        String msg = "";
        try {
            dpSolver.solve("test-T16", "Invalid", vols, slots, new int[1][21], new boolean[1][21], cfg);
        } catch (ValidationException ex) {
            caught = true;
            msg = ex.getMessage();
        }
        return new TestScenarioResultDto(
                "T16", "Invalid Input (>20 Slots Guard)", "Validation",
                "1 Volunteer x 21 Slots (exceeds 2^20 limit)",
                "ValidationException rejected",
                caught ? "Rejected: " + msg : "Did not reject",
                caught, false, null, null, 0L, 0L,
                "Guards against exponential 2^S memory overflow when S > 20."
        );
    }

    private boolean[][] allTrue(int v, int s) {
        boolean[][] m = new boolean[v][s];
        for (int i = 0; i < v; i++) {
            for (int j = 0; j < s; j++) m[i][j] = true;
        }
        return m;
    }

    private int[][] buildDiagonalBoostMatrix(int v, int s) {
        int[][] m = new int[v][s];
        for (int i = 0; i < v; i++) {
            for (int j = 0; j < s; j++) {
                m[i][j] = (i == j) ? 10 : ((i + j) % 5 + 1);
            }
        }
        return m;
    }
}
