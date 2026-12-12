package com.festivalflow.algorithm;

import com.festivalflow.dto.*;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;

/**
 * Manual Java 21 implementation of Bitmask Dynamic Programming & Subset DP (State Compression)
 * for Intelligent Festival Volunteer Allocation.
 *
 * CORE IDEA:
 *   dp[i][mask] = maximum compatibility score after considering the first 'i' volunteers,
 *                 where the binary bits of 'mask' represent which activity slots are filled.
 *                 (Bit j = 1 means activity j is filled; Bit j = 0 means activity j is free.)
 */
@Component
public class BitmaskDpSolver {

    // Very small negative number meaning "impossible / not reachable yet" (divided by 4 to prevent overflow)
    public static final long NEG_INF = Long.MIN_VALUE / 4;
    // Maximum 20 activity slots allowed because 2^20 = 1,048,576 states (more would use too much RAM)
    public static final int MAX_SUPPORTED_SLOTS = 20;

    public AllocationResultDto solve(
            String runId,
            String festivalName,
            List<Volunteer> volunteers,
            List<ActivitySlot> activities,
            int[][] scores,
            boolean[][] compatible,
            AllocationConfig config
    ) {
        long startNs = System.nanoTime();

        // Count how many volunteers (V) and activity slots (S) we have
        int V = volunteers.size();
        int S = activities.size();

        // Safety check: stop if there are more than 20 slots so 2^S does not run out of memory
        if (S > MAX_SUPPORTED_SLOTS) {
            throw new ValidationException(
                    "Bitmask DP supports at most " + MAX_SUPPORTED_SLOTS +
                    " activity slots (2^S states). Received " + S + " slots."
            );
        }

        // =====================================================================
        // 1. STATE COMPRESSION & DP TABLE INITIALIZATION
        //    totalMasks = 2^S (every subset of S activity slots)
        // =====================================================================
        // 1 << S means 2^S. Example: if S = 3 slots, totalMasks = 8 (binary 000 to 111)
        int totalMasks = 1 << S;
        // Build a bitmask where bit j = 1 means activity j is mandatory (must be filled)
        int mandatoryMask = computeMandatoryMask(activities, config.getMandatoryPolicy());

        // dp[i][mask] = best total score after checking first i volunteers with 'mask' slots filled
        long[][] dp = new long[V + 1][totalMasks];
        // parentMask[i][mask] remembers which mask we came from (used to rebuild the answer at the end)
        int[][] parentMask = new int[V + 1][totalMasks];
        // chosenSlotsMask[i][mask] remembers which activity bit(s) volunteer i-1 took (0 if skipped)
        int[][] chosenSlotsMask = new int[V + 1][totalMasks];

        // Start every cell as unreachable (NEG_INF) before filling the table
        for (int i = 0; i <= V; i++) {
            Arrays.fill(dp[i], NEG_INF);
            Arrays.fill(parentMask[i], -1);
            Arrays.fill(chosenSlotsMask[i], 0);
        }
        dp[0][0] = 0L; // Base case: 0 volunteers processed, 0 slots filled (000...) -> score is 0

        TraceCollector trace = new TraceCollector(config.isIncludeTrace(), config.getMaxTraceEvents(), S);
        int maxCap = Math.max(1, config.getMaxSlotsPerVolunteer());

        // =====================================================================
        // 2. MAIN BITMASK DP LOOP (Volunteer by Volunteer, Mask by Mask)
        // =====================================================================
        for (int i = 0; i < V; i++) {
            Volunteer vol = volunteers.get(i);

            for (int mask = 0; mask < totalMasks; mask++) {
                if (dp[i][mask] == NEG_INF) {
                    continue; // Unreachable state
                }
                trace.processedStates++;
                long currentScore = dp[i][mask];

                // TRANSITION A (Bitmask DP): Skip volunteer i -> keep the same 'mask'
                trySkipVolunteer(i, vol, mask, currentScore, dp, parentMask, chosenSlotsMask, activities, config, trace);

                // TRANSITION B: Assign volunteer i
                if (maxCap == 1) {
                    // BITMASK DP (1-to-1): Try assigning volunteer i to one free compatible slot j
                    trySingleSlotBitmaskDp(i, vol, mask, currentScore, S, activities, scores, compatible,
                            dp, parentMask, chosenSlotsMask, config, trace);
                } else {
                    // SUBSET DP (Multi-slot): Enumerate valid subsets of free compatible slots
                    tryMultiSlotSubsetDp(i, vol, mask, currentScore, S, maxCap, activities, scores, compatible,
                            dp, parentMask, chosenSlotsMask, config, trace);
                }
            }
        }

        // =====================================================================
        // 3. OPTIMAL FINAL MASK SELECTION (Enforce Mandatory Slots)
        // =====================================================================
        int bestMask = findBestFinalMask(V, totalMasks, mandatoryMask, dp, activities, config);
        boolean feasible = (bestMask != -1);
        long bestScore = feasible ? dp[V][bestMask] : NEG_INF;

        // =====================================================================
        // 4. RECONSTRUCT OPTIMAL ASSIGNMENTS FROM parentMask & chosenSlotsMask
        // =====================================================================
        List<AssignmentMappingDto> assignments = new ArrayList<>();
        List<OptimalPathStepDto> optimalPath = new ArrayList<>();
        Set<Integer> assignedVolunteerIndices = new HashSet<>();

        if (feasible) {
            reconstructAssignments(V, S, bestMask, volunteers, activities, scores, config,
                    dp, parentMask, chosenSlotsMask, assignments, optimalPath, assignedVolunteerIndices);
        }

        List<String> unassignedVolunteers = collectUnassignedVolunteers(V, volunteers, assignedVolunteerIndices);
        List<String> unfilledSlots = collectUnfilledSlots(S, activities, feasible ? bestMask : 0);

        // =====================================================================
        // 5. COMPLEXITY & DIAGNOSTICS (For Algorithm Lab & Result Summary)
        // =====================================================================
        long reachableStates = countReachableStates(V, totalMasks, dp);
        List<DpTableCellDto> dpTableCells = new ArrayList<>();
        boolean dpTableTruncated = buildDpTablePreview(V, S, totalMasks, dp, parentMask, chosenSlotsMask, dpTableCells);

        long durationNs = Math.max(1L, System.nanoTime() - startNs);
        AllocationStatisticsDto stats = buildStatistics(V, S, totalMasks, maxCap, reachableStates, durationNs, trace);
        String statusMsg = buildStatusMessage(V, S, feasible, bestScore, unfilledSlots.size());

        return new AllocationResultDto(
                runId,
                Instant.now().toString(),
                festivalName,
                feasible,
                statusMsg,
                feasible ? bestScore : null,
                V,
                S,
                assignedVolunteerIndices.size(),
                unassignedVolunteers.size(),
                S - unfilledSlots.size(),
                unfilledSlots.size(),
                feasible,
                assignments,
                unassignedVolunteers,
                unfilledSlots,
                config,
                stats,
                null,
                optimalPath,
                dpTableCells,
                dpTableTruncated,
                trace.events,
                trace.totalGenerated,
                trace.truncated
        );
    }

    /**
     * BITMASK DP — Skip Transition:
     * Carry currentScore from dp[i][mask] to dp[i+1][mask] without assigning volunteer i.
     */
    private void trySkipVolunteer(
            int i,
            Volunteer vol,
            int mask,
            long currentScore,
            long[][] dp,
            int[][] parentMask,
            int[][] chosenSlotsMask,
            List<ActivitySlot> activities,
            AllocationConfig config,
            TraceCollector trace
    ) {
        trace.skippedTransitions++;
        boolean skipUpdated = isBetterTransition(
                currentScore, dp[i + 1][mask], mask, mask, activities, config.getTieBreakingPolicy(), true
        );
        if (skipUpdated) {
            dp[i + 1][mask] = currentScore;
            parentMask[i + 1][mask] = mask;
            chosenSlotsMask[i + 1][mask] = 0;
        }
        if (trace.enabled) {
            String msg = skipUpdated
                    ? String.format("Skipped %s: carried score %d from mask %s to row %d.",
                            vol.getName(), currentScore, toBinary(mask, trace.slots), i + 1)
                    : String.format("Skipped %s: candidate score %d did not beat existing %d at mask %s.",
                            vol.getName(), currentScore, dp[i + 1][mask], toBinary(mask, trace.slots));
            trace.add(i, vol, mask, mask, -1, "Skip Volunteer", currentScore, 0, currentScore,
                    dp[i + 1][mask] == NEG_INF ? null : dp[i + 1][mask],
                    "SKIP", skipUpdated ? "UPDATED" : "NOT_BETTER", skipUpdated, msg);
        }
    }

    /**
     * BITMASK DP — 1-to-1 Assign Transition:
     * For each slot j:
     *   - Check if slot j is already taken: (mask & (1 << j)) != 0
     *   - Check compatibility: compatible[i][j]
     *   - Update mask: newMask = mask | (1 << j)
     */
    private void trySingleSlotBitmaskDp(
            int i,
            Volunteer vol,
            int mask,
            long currentScore,
            int S,
            List<ActivitySlot> activities,
            int[][] scores,
            boolean[][] compatible,
            long[][] dp,
            int[][] parentMask,
            int[][] chosenSlotsMask,
            AllocationConfig config,
            TraceCollector trace
    ) {
        for (int j = 0; j < S; j++) {
            ActivitySlot slot = activities.get(j);
            // bit = 1 << j creates a mask with ONLY bit j turned ON (e.g., j=2 -> 100 in binary)
            int bit = 1 << j;

            // Bitwise AND checks if bit j is already 1 in 'mask' (meaning slot j is already taken)
            if ((mask & bit) != 0) {
                trace.rejectedTransitions++;
                trace.addBlocked(i, vol, mask, j, slot.getName(), currentScore, null, "REJECTED_OCCUPIED",
                        String.format("Bit %d (%s) is already 1 in mask %s; cannot assign %s.",
                                j, slot.getName(), toBinary(mask, S), vol.getName()));
                continue;
            }

            // Skip if volunteer i is marked incompatible with activity slot j
            if (!compatible[i][j]) {
                trace.rejectedTransitions++;
                trace.addBlocked(i, vol, mask, j, slot.getName(), currentScore, scores[i][j], "REJECTED_INCOMPATIBLE",
                        String.format("Compatibility restriction: %s is marked incompatible with %s.",
                                vol.getName(), slot.getName()));
                continue;
            }

            // Bitwise OR turns ON bit j to mark activity slot j as filled in the new mask
            int newMask = mask | bit;
            // Add this volunteer-to-slot score to the best score so far
            int edgeScore = scores[i][j];
            long candidate = currentScore + edgeScore;
            Long existingBefore = dp[i + 1][newMask] == NEG_INF ? null : dp[i + 1][newMask];

            trace.assignmentTransitions++;
            // Check if this new score beats whatever was previously stored in dp[i+1][newMask]
            boolean updated = isBetterTransition(
                    candidate, dp[i + 1][newMask], newMask, newMask, activities, config.getTieBreakingPolicy(), false
            );
            if (updated) {
                dp[i + 1][newMask] = candidate;          // Save better score
                parentMask[i + 1][newMask] = mask;       // Remember previous mask for backtracking
                chosenSlotsMask[i + 1][newMask] = bit;   // Remember which slot volunteer i took
            }

            if (trace.enabled) {
                String msg = updated
                        ? String.format("Assigned %s -> %s (+%d): %s | (1<<%d) = %s, DP[%d][%s] = %d.",
                                vol.getName(), slot.getName(), edgeScore,
                                toBinary(mask, S), j, toBinary(newMask, S), i + 1, toBinary(newMask, S), candidate)
                        : String.format("Evaluated %s -> %s (+%d = %d): did not improve existing DP[%d][%s] = %d.",
                                vol.getName(), slot.getName(), edgeScore, candidate,
                                i + 1, toBinary(newMask, S), existingBefore);
                trace.add(i, vol, mask, newMask, j, slot.getName(), currentScore, edgeScore, candidate, existingBefore,
                        "ASSIGN", updated ? "UPDATED" : "NOT_BETTER", updated, msg);
            }
        }
    }

    /**
     * SUBSET DP — Multi-Slot Submask Enumeration (when maxSlotsPerVolunteer > 1):
     * Collects all free & compatible slots into 'availableCompatMask', then iterates
     * over every non-empty subset 'sub' using: sub = (sub - 1) & availableCompatMask.
     */
    private void tryMultiSlotSubsetDp(
            int i,
            Volunteer vol,
            int mask,
            long currentScore,
            int S,
            int maxCap,
            List<ActivitySlot> activities,
            int[][] scores,
            boolean[][] compatible,
            long[][] dp,
            int[][] parentMask,
            int[][] chosenSlotsMask,
            AllocationConfig config,
            TraceCollector trace
    ) {
        // Step 1: Build a mask of all slots that are BOTH free right now AND compatible with volunteer i
        int availableCompatMask = 0;
        for (int j = 0; j < S; j++) {
            if ((mask & (1 << j)) == 0 && compatible[i][j]) {
                availableCompatMask |= (1 << j);
            }
        }

        // Step 2 (Subset DP): Loop through every non-empty subset 'sub' of availableCompatMask
        // Trick: (sub - 1) & availableCompatMask jumps directly to the next smaller valid subset
        for (int sub = availableCompatMask; sub > 0; sub = (sub - 1) & availableCompatMask) {
            // Skip subsets that assign more slots than this volunteer's maxCap allows
            if (Integer.bitCount(sub) > maxCap) {
                continue;
            }
            // Merge the chosen subset 'sub' into the current mask using Bitwise OR
            int newMask = mask | sub;
            int sumEdge = 0;
            StringBuilder slotNames = new StringBuilder();
            for (int j = 0; j < S; j++) {
                if ((sub & (1 << j)) != 0) {
                    sumEdge += scores[i][j];
                    if (!slotNames.isEmpty()) slotNames.append(" + ");
                    slotNames.append(activities.get(j).getName());
                }
            }

            long candidate = currentScore + sumEdge;
            Long existingBefore = dp[i + 1][newMask] == NEG_INF ? null : dp[i + 1][newMask];
            trace.assignmentTransitions++;

            boolean updated = isBetterTransition(
                    candidate, dp[i + 1][newMask], newMask, newMask, activities, config.getTieBreakingPolicy(), false
            );
            if (updated) {
                dp[i + 1][newMask] = candidate;
                parentMask[i + 1][newMask] = mask;
                chosenSlotsMask[i + 1][newMask] = sub;
            }

            if (trace.enabled) {
                String msg = String.format("Assigned %s -> [%s] (edge %d): mask %s -> %s, score %d (%s).",
                        vol.getName(), slotNames, sumEdge,
                        toBinary(mask, S), toBinary(newMask, S), candidate,
                        updated ? "UPDATED" : "NOT_BETTER");
                trace.add(i, vol, mask, newMask, -1, slotNames.toString(), currentScore, sumEdge, candidate, existingBefore,
                        "MULTI_ASSIGN", updated ? "UPDATED" : "NOT_BETTER", updated, msg);
            }
        }
    }

    /**
     * Scans row V of the DP table and returns the highest-scoring mask
     * that covers all mandatory slots: (mask & mandatoryMask) == mandatoryMask.
     */
    private int findBestFinalMask(
            int V,
            int totalMasks,
            int mandatoryMask,
            long[][] dp,
            List<ActivitySlot> activities,
            AllocationConfig config
    ) {
        int bestMask = -1;
        long bestScore = NEG_INF;
        for (int mask = 0; mask < totalMasks; mask++) {
            if (dp[V][mask] == NEG_INF) continue;
            if ((mask & mandatoryMask) != mandatoryMask) continue;

            if (bestMask == -1 || isBetterFinalMask(
                    dp[V][mask], bestScore, mask, bestMask, activities, config.getTieBreakingPolicy())) {
                bestScore = dp[V][mask];
                bestMask = mask;
            }
        }
        return bestMask;
    }

    /**
     * Walks backward from dp[V][bestMask] using parentMask & chosenSlotsMask
     * to recover the exact volunteer-to-activity mapping.
     */
    private void reconstructAssignments(
            int V,
            int S,
            int bestMask,
            List<Volunteer> volunteers,
            List<ActivitySlot> activities,
            int[][] scores,
            AllocationConfig config,
            long[][] dp,
            int[][] parentMask,
            int[][] chosenSlotsMask,
            List<AssignmentMappingDto> assignments,
            List<OptimalPathStepDto> optimalPath,
            Set<Integer> assignedVolunteerIndices
    ) {
        int[] pathMasks = new int[V + 1];
        int[] pathChosen = new int[V + 1];
        int currMask = bestMask;
        for (int i = V; i >= 1; i--) {
            pathMasks[i] = currMask;
            pathChosen[i] = chosenSlotsMask[i][currMask];
            currMask = parentMask[i][currMask];
        }
        pathMasks[0] = 0;

        optimalPath.add(new OptimalPathStepDto(0, "Initial State", 0, toBinary(0, S), 0L, "BASE_CASE", List.of(), 0));

        for (int i = 1; i <= V; i++) {
            Volunteer vol = volunteers.get(i - 1);
            int chosen = pathChosen[i];
            int stepEdge = 0;
            List<String> slotNames = new ArrayList<>();

            if (chosen != 0) {
                assignedVolunteerIndices.add(i - 1);
                for (int j = 0; j < S; j++) {
                    if ((chosen & (1 << j)) != 0) {
                        ActivitySlot slot = activities.get(j);
                        int sc = scores[i - 1][j];
                        stepEdge += sc;
                        slotNames.add(slot.getName());
                        assignments.add(new AssignmentMappingDto(
                                vol.getId(), vol.getName(), slot.getId(), slot.getName(),
                                sc, isSlotMandatory(slot, config.getMandatoryPolicy()), slot.getPriority(), "Assigned"
                        ));
                    }
                }
            }

            optimalPath.add(new OptimalPathStepDto(
                    i, vol.getName(), pathMasks[i], toBinary(pathMasks[i], S),
                    dp[i][pathMasks[i]], chosen == 0 ? "SKIP" : "ASSIGN", slotNames, stepEdge
            ));
        }
    }

    private List<String> collectUnassignedVolunteers(int V, List<Volunteer> volunteers, Set<Integer> assignedIndices) {
        List<String> list = new ArrayList<>();
        for (int i = 0; i < V; i++) {
            if (!assignedIndices.contains(i)) {
                list.add(volunteers.get(i).getName());
            }
        }
        return list;
    }

    private List<String> collectUnfilledSlots(int S, List<ActivitySlot> activities, int finalMask) {
        List<String> list = new ArrayList<>();
        for (int j = 0; j < S; j++) {
            if ((finalMask & (1 << j)) == 0) {
                list.add(activities.get(j).getName());
            }
        }
        return list;
    }

    private long countReachableStates(int V, int totalMasks, long[][] dp) {
        long count = 0;
        for (int i = 0; i <= V; i++) {
            for (int mask = 0; mask < totalMasks; mask++) {
                if (dp[i][mask] != NEG_INF) count++;
            }
        }
        return count;
    }

    private boolean buildDpTablePreview(
            int V, int S, int totalMasks, long[][] dp, int[][] parentMask, int[][] chosenSlotsMask,
            List<DpTableCellDto> cells
    ) {
        long theoreticalStates = (long) (V + 1) * totalMasks;
        if (theoreticalStates <= 1200) {
            for (int i = 0; i <= V; i++) {
                for (int mask = 0; mask < totalMasks; mask++) {
                    boolean reach = dp[i][mask] != NEG_INF;
                    cells.add(new DpTableCellDto(
                            i, mask, toBinary(mask, S), reach ? dp[i][mask] : null, reach,
                            parentMask[i][mask], parentMask[i][mask] >= 0 ? toBinary(parentMask[i][mask], S) : "-",
                            chosenSlotsMask[i][mask], chosenSlotsMask[i][mask] == 0 ? (i == 0 ? "BASE" : "SKIP") : "ASSIGN"
                    ));
                }
            }
            return false;
        }
        for (int i = 0; i <= V; i++) {
            for (int mask = 0; mask < totalMasks; mask++) {
                if (dp[i][mask] != NEG_INF) {
                    if (cells.size() >= 1200) return true;
                    cells.add(new DpTableCellDto(
                            i, mask, toBinary(mask, S), dp[i][mask], true,
                            parentMask[i][mask], parentMask[i][mask] >= 0 ? toBinary(parentMask[i][mask], S) : "-",
                            chosenSlotsMask[i][mask], chosenSlotsMask[i][mask] == 0 ? (i == 0 ? "BASE" : "SKIP") : "ASSIGN"
                    ));
                }
            }
        }
        return true;
    }

    private AllocationStatisticsDto buildStatistics(
            int V, int S, int totalMasks, int maxCap, long reachableStates, long durationNs, TraceCollector trace
    ) {
        long theoreticalStates = (long) (V + 1) * totalMasks;
        double durationMs = durationNs / 1_000_000.0;
        long estimatedMemoryBytes = theoreticalStates * 16L;
        String complexityModel = maxCap == 1 ? "Default 1-to-1 (O(V * S * 2^S))" : "Multi-Slot Subset (O(V * 3^S) worst-case)";
        String timeFormula = maxCap == 1 ? "O(V · S · 2^S)" : "O(V · 3^S)";
        return new AllocationStatisticsDto(
                V, S, totalMasks, theoreticalStates, reachableStates, trace.processedStates,
                trace.skippedTransitions + trace.assignmentTransitions, trace.skippedTransitions,
                trace.assignmentTransitions, trace.rejectedTransitions, durationNs,
                Math.round(durationMs * 1000.0) / 1000.0, estimatedMemoryBytes,
                complexityModel, timeFormula, "O(V · 2^S)"
        );
    }

    private String buildStatusMessage(int V, int S, boolean feasible, long bestScore, int unfilledCount) {
        if (V == 0 && S == 0) {
            return "Trivial empty allocation: 0 volunteers and 0 activity slots.";
        }
        if (!feasible) {
            return "Impossible allocation: mandatory activity slots could not all be covered under current compatibility restrictions.";
        }
        if (unfilledCount == 0) {
            return "Optimal allocation found: all activity slots filled with maximum compatibility score " + bestScore + ".";
        }
        return "Optimal allocation found: mandatory constraints satisfied; " + unfilledCount + " optional slot(s) left unfilled.";
    }

    private int computeMandatoryMask(List<ActivitySlot> activities, AllocationConfig.MandatoryPolicy policy) {
        int mask = 0;
        for (int j = 0; j < activities.size(); j++) {
            if (isSlotMandatory(activities.get(j), policy)) {
                mask |= (1 << j);
            }
        }
        return mask;
    }

    private boolean isSlotMandatory(ActivitySlot slot, AllocationConfig.MandatoryPolicy policy) {
        return switch (policy) {
            case ALL_MANDATORY -> true;
            case ALL_OPTIONAL -> false;
            case RESPECT_ACTIVITY_FLAGS -> slot.isMandatory();
        };
    }

    private boolean isBetterTransition(
            long candidateScore, long existingScore, int candidateMask, int existingMask,
            List<ActivitySlot> activities, AllocationConfig.TieBreakingPolicy tiePolicy, boolean isSkip
    ) {
        if (existingScore == NEG_INF) return true;
        if (candidateScore > existingScore) return true;
        if (candidateScore < existingScore) return false;
        if (isSkip) return false;
        return breakTie(candidateMask, existingMask, activities, tiePolicy);
    }

    private boolean isBetterFinalMask(
            long candidateScore, long bestScore, int candidateMask, int bestMask,
            List<ActivitySlot> activities, AllocationConfig.TieBreakingPolicy tiePolicy
    ) {
        if (candidateScore > bestScore) return true;
        if (candidateScore < bestScore) return false;
        return breakTie(candidateMask, bestMask, activities, tiePolicy);
    }

    private boolean breakTie(
            int candidateMask, int existingMask, List<ActivitySlot> activities, AllocationConfig.TieBreakingPolicy tiePolicy
    ) {
        return switch (tiePolicy) {
            case PREFER_MORE_SLOTS_FILLED -> Integer.bitCount(candidateMask) > Integer.bitCount(existingMask);
            case PREFER_HIGHER_PRIORITY_SLOTS -> prioritySum(candidateMask, activities) > prioritySum(existingMask, activities);
            case FIRST_FOUND -> false;
        };
    }

    private int prioritySum(int mask, List<ActivitySlot> activities) {
        int sum = 0;
        for (int j = 0; j < activities.size(); j++) {
            if ((mask & (1 << j)) != 0) sum += activities.get(j).getPriority();
        }
        return sum;
    }

    public static String toBinary(int mask, int slots) {
        if (slots <= 0) return "0";
        String bin = Integer.toBinaryString(mask);
        if (bin.length() >= slots) return bin;
        return "0".repeat(slots - bin.length()) + bin;
    }

    private static final class TraceCollector {
        final boolean enabled;
        final int maxTrace;
        final int slots;
        final List<DpTraceEventDto> events = new ArrayList<>();
        int totalGenerated = 0;
        boolean truncated = false;
        long processedStates = 0;
        long skippedTransitions = 0;
        long assignmentTransitions = 0;
        long rejectedTransitions = 0;

        TraceCollector(boolean enabled, int maxTrace, int slots) {
            this.enabled = enabled;
            this.maxTrace = maxTrace;
            this.slots = slots;
        }

        void add(int i, Volunteer vol, int mask, int newMask, int slotIdx, String slotName,
                 long prevScore, Integer edgeScore, Long candScore, Long existingBefore,
                 String action, String outcome, boolean updated, String msg) {
            if (!enabled) return;
            totalGenerated++;
            if (events.size() < maxTrace) {
                events.add(new DpTraceEventDto(
                        totalGenerated, i, vol.getId(), vol.getName(),
                        mask, toBinary(mask, slots), newMask, toBinary(newMask, slots),
                        slotIdx, slotName, prevScore, edgeScore, candScore, existingBefore,
                        action, outcome, updated, msg
                ));
            } else {
                truncated = true;
            }
        }

        void addBlocked(int i, Volunteer vol, int mask, int slotIdx, String slotName,
                        long prevScore, Integer edgeScore, String action, String msg) {
            add(i, vol, mask, mask, slotIdx, slotName, prevScore, edgeScore, null, null, action, "BLOCKED", false, msg);
        }
    }
}
