package com.festivalflow.algorithm;

import com.festivalflow.dto.AllocationResultDto;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class BitmaskDpSolverTest {

    private final BitmaskDpSolver dpSolver = new BitmaskDpSolver();
    private final GreedyBaselineSolver greedySolver = new GreedyBaselineSolver();
    private final BruteForceReferenceSolver bruteForceSolver = new BruteForceReferenceSolver();

    private List<Volunteer> makeVols(int count) {
        List<Volunteer> list = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            list.add(new Volunteer("v" + i, "Vol-" + i, "", List.of(), "Senior", List.of(), "Full", ""));
        }
        return list;
    }

    private List<ActivitySlot> makeSlots(int count, boolean mandatory) {
        List<ActivitySlot> list = new ArrayList<>();
        for (int j = 0; j < count; j++) {
            list.add(new ActivitySlot("a" + j, "Slot-" + j, "", List.of(), 5, mandatory, "09:00", "Main"));
        }
        return list;
    }

    private boolean[][] allCompat(int v, int s) {
        boolean[][] c = new boolean[v][s];
        for (int i = 0; i < v; i++) {
            for (int j = 0; j < s; j++) c[i][j] = true;
        }
        return c;
    }

    @Test
    void testNormalAllocation() {
        var vols = makeVols(3);
        var slots = makeSlots(3, true);
        int[][] scores = {{9, 7, 8}, {8, 9, 6}, {7, 8, 10}};
        var cfg = new AllocationConfig();
        var res = dpSolver.solve("r1", "Test", vols, slots, scores, allCompat(3, 3), cfg);

        assertTrue(res.feasible());
        assertEquals(28L, res.totalScore());
        assertEquals(3, res.assignments().size());
    }

    @Test
    void testDpBeatsGreedyOnCompetingScores() {
        var vols = makeVols(2);
        var slots = makeSlots(2, true);
        int[][] scores = {{10, 9}, {9, 1}};
        boolean[][] compat = allCompat(2, 2);
        var cfg = new AllocationConfig();

        var dpRes = dpSolver.solve("r2", "Test", vols, slots, scores, compat, cfg);
        var greedyRes = greedySolver.solve(vols, slots, scores, compat, cfg, dpRes.totalScore(), dpRes.feasible());

        assertTrue(dpRes.feasible());
        assertEquals(18L, dpRes.totalScore());
        assertEquals(11L, greedyRes.totalScore());
        assertEquals(7L, greedyRes.dpAdvantage());
    }

    @Test
    void testNegativeScoresMandatoryAndOptional() {
        var vols = makeVols(2);
        var slotsMand = makeSlots(2, true);
        int[][] scores = {{-2, -5}, {-4, -3}};
        boolean[][] compat = allCompat(2, 2);

        var cfgMand = new AllocationConfig();
        cfgMand.setMandatoryPolicy(AllocationConfig.MandatoryPolicy.ALL_MANDATORY);
        var resMand = dpSolver.solve("r3a", "Test", vols, slotsMand, scores, compat, cfgMand);
        assertTrue(resMand.feasible());
        assertEquals(-5L, resMand.totalScore());

        var cfgOpt = new AllocationConfig();
        cfgOpt.setMandatoryPolicy(AllocationConfig.MandatoryPolicy.ALL_OPTIONAL);
        var resOpt = dpSolver.solve("r3b", "Test", vols, slotsMand, scores, compat, cfgOpt);
        assertTrue(resOpt.feasible());
        assertEquals(0L, resOpt.totalScore());
    }

    @Test
    void testImpossibleMandatoryAllocation() {
        var vols = makeVols(2);
        var slots = makeSlots(3, true);
        int[][] scores = {{9, 8, 7}, {6, 5, 4}};
        var cfg = new AllocationConfig();
        var res = dpSolver.solve("r4", "Test", vols, slots, scores, allCompat(2, 3), cfg);

        assertFalse(res.feasible());
        assertNull(res.totalScore());
    }

    @Test
    void testIncompatiblePairRespected() {
        var vols = makeVols(2);
        var slots = makeSlots(2, true);
        int[][] scores = {{10, 4}, {3, 8}};
        boolean[][] compat = {{false, true}, {true, true}};
        var cfg = new AllocationConfig();
        var res = dpSolver.solve("r5", "Test", vols, slots, scores, compat, cfg);

        assertTrue(res.feasible());
        assertEquals(7L, res.totalScore());
    }

    @Test
    void testEmptyBoundaries() {
        var cfg = new AllocationConfig();
        // 0 volunteers, 2 mandatory slots -> infeasible
        var resEmptyVols = dpSolver.solve("r6a", "Test", List.of(), makeSlots(2, true), new int[0][2], new boolean[0][2], cfg);
        assertFalse(resEmptyVols.feasible());

        // 3 volunteers, 0 slots -> feasible with score 0
        var resEmptySlots = dpSolver.solve("r6b", "Test", makeVols(3), List.of(), new int[3][0], new boolean[3][0], cfg);
        assertTrue(resEmptySlots.feasible());
        assertEquals(0L, resEmptySlots.totalScore());
    }

    @Test
    void testMaxSlotsGuardThrowsValidationException() {
        var vols = makeVols(1);
        var slots = makeSlots(21, false);
        var cfg = new AllocationConfig();
        assertThrows(ValidationException.class, () ->
                dpSolver.solve("r7", "Test", vols, slots, new int[1][21], new boolean[1][21], cfg));
    }

    @Test
    void testRandomizedCrossValidationAgainstBruteForce() {
        Random rng = new Random(42);
        for (int trial = 0; trial < 50; trial++) {
            int V = 1 + rng.nextInt(5);
            int S = 1 + rng.nextInt(5);
            boolean mandatory = rng.nextBoolean();
            int cap = 1 + rng.nextInt(2);

            var vols = makeVols(V);
            var slots = makeSlots(S, mandatory);
            int[][] scores = new int[V][S];
            boolean[][] compat = new boolean[V][S];

            for (int i = 0; i < V; i++) {
                for (int j = 0; j < S; j++) {
                    scores[i][j] = rng.nextInt(16) - 5; // [-5, 10]
                    compat[i][j] = rng.nextDouble() < 0.75;
                }
            }

            var cfg = new AllocationConfig();
            cfg.setMandatoryPolicy(mandatory
                    ? AllocationConfig.MandatoryPolicy.ALL_MANDATORY
                    : AllocationConfig.MandatoryPolicy.ALL_OPTIONAL);
            cfg.setMaxSlotsPerVolunteer(cap);
            cfg.setIncludeTrace(false);

            AllocationResultDto dpRes = dpSolver.solve("trial-" + trial, "Rand", vols, slots, scores, compat, cfg);
            BruteForceReferenceSolver.BruteForceResult bfRes = bruteForceSolver.solve(vols, slots, scores, compat, cfg);

            assertEquals(bfRes.feasible(), dpRes.feasible(), "Feasibility mismatch at trial " + trial);
            if (dpRes.feasible()) {
                assertEquals(bfRes.bestScore(), dpRes.totalScore(), "Score mismatch at trial " + trial);
            }
        }
    }
}
