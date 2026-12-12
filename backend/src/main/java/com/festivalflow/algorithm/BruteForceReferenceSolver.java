package com.festivalflow.algorithm;

import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Independent Brute-Force Backtracking Reference Solver.
 * Used in JUnit 5 tests and the Test Lab to mathematically cross-validate
 * the Bitmask DP solver on small inputs.
 */
@Component
public class BruteForceReferenceSolver {

    public record BruteForceResult(boolean feasible, long bestScore) {}

    private long bestScore;
    private boolean found;

    public BruteForceResult solve(
            List<Volunteer> volunteers,
            List<ActivitySlot> activities,
            int[][] scores,
            boolean[][] compatible,
            AllocationConfig config
    ) {
        bestScore = Long.MIN_VALUE;
        found = false;

        int V = volunteers.size();
        int S = activities.size();
        int mandatoryMask = 0;
        for (int j = 0; j < S; j++) {
            boolean isMand = switch (config.getMandatoryPolicy()) {
                case ALL_MANDATORY -> true;
                case ALL_OPTIONAL -> false;
                case RESPECT_ACTIVITY_FLAGS -> activities.get(j).isMandatory();
            };
            if (isMand) mandatoryMask |= (1 << j);
        }

        int maxCap = Math.max(1, config.getMaxSlotsPerVolunteer());
        dfs(0, 0, 0L, V, S, maxCap, mandatoryMask, scores, compatible);
        return new BruteForceResult(found, found ? bestScore : 0L);
    }

    private void dfs(
            int volIdx,
            int usedMask,
            long currentScore,
            int V,
            int S,
            int maxCap,
            int mandatoryMask,
            int[][] scores,
            boolean[][] compatible
    ) {
        if (volIdx == V) {
            if ((usedMask & mandatoryMask) == mandatoryMask) {
                if (!found || currentScore > bestScore) {
                    found = true;
                    bestScore = currentScore;
                }
            }
            return;
        }

        // Option 1: skip volunteer volIdx
        dfs(volIdx + 1, usedMask, currentScore, V, S, maxCap, mandatoryMask, scores, compatible);

        // Option 2: assign 1..maxCap compatible unused slots to volunteer volIdx
        assignSubsets(volIdx, 0, 0, usedMask, currentScore, V, S, maxCap, mandatoryMask, scores, compatible);
    }

    private void assignSubsets(
            int volIdx,
            int startSlot,
            int pickedCount,
            int usedMask,
            long currentScore,
            int V,
            int S,
            int maxCap,
            int mandatoryMask,
            int[][] scores,
            boolean[][] compatible
    ) {
        if (pickedCount > 0) {
            dfs(volIdx + 1, usedMask, currentScore, V, S, maxCap, mandatoryMask, scores, compatible);
        }
        if (pickedCount == maxCap) {
            return;
        }
        for (int j = startSlot; j < S; j++) {
            int bit = 1 << j;
            if ((usedMask & bit) == 0 && compatible[volIdx][j]) {
                assignSubsets(
                        volIdx, j + 1, pickedCount + 1,
                        usedMask | bit, currentScore + scores[volIdx][j],
                        V, S, maxCap, mandatoryMask, scores, compatible
                );
            }
        }
    }
}
