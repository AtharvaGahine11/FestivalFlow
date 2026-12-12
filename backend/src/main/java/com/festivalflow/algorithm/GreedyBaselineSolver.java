package com.festivalflow.algorithm;

import com.festivalflow.dto.AssignmentMappingDto;
import com.festivalflow.dto.GreedyComparisonDto;
import com.festivalflow.model.ActivitySlot;
import com.festivalflow.model.AllocationConfig;
import com.festivalflow.model.Volunteer;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Independent Greedy Heuristic Baseline for comparison against Bitmask DP.
 * Sorts all compatible (volunteer, slot) pairs by descending score and greedily assigns.
 * NOTE: This is a heuristic and does NOT guarantee global optimality or mandatory-slot feasibility.
 */
@Component
public class GreedyBaselineSolver {

    private record Edge(int vIdx, int sIdx, int score, boolean mandatory, int priority) {}

    public GreedyComparisonDto solve(
            List<Volunteer> volunteers,
            List<ActivitySlot> activities,
            int[][] scores,
            boolean[][] compatible,
            AllocationConfig config,
            Long dpOptimalScore,
            boolean dpFeasible
    ) {
        int V = volunteers.size();
        int S = activities.size();
        int maxCap = Math.max(1, config.getMaxSlotsPerVolunteer());

        List<Edge> edges = new ArrayList<>();
        for (int i = 0; i < V; i++) {
            for (int j = 0; j < S; j++) {
                if (compatible[i][j]) {
                    ActivitySlot slot = activities.get(j);
                    boolean isMand = switch (config.getMandatoryPolicy()) {
                        case ALL_MANDATORY -> true;
                        case ALL_OPTIONAL -> false;
                        case RESPECT_ACTIVITY_FLAGS -> slot.isMandatory();
                    };
                    // Skip negative scores when optional unless needed, or sort purely by score
                    edges.add(new Edge(i, j, scores[i][j], isMand, slot.getPriority()));
                }
            }
        }

        edges.sort(Comparator.comparingInt(Edge::score).reversed()
                .thenComparing(Edge::mandatory, Comparator.reverseOrder())
                .thenComparingInt(Edge::priority).reversed());

        int[] volUsed = new int[V];
        boolean[] slotUsed = new boolean[S];
        List<AssignmentMappingDto> assignments = new ArrayList<>();
        long totalScore = 0;

        for (Edge e : edges) {
            if (slotUsed[e.sIdx]) continue;
            if (volUsed[e.vIdx] >= maxCap) continue;
            // For optional negative-score edges, greedy wouldn't pick them if score < 0
            if (e.score < 0 && !e.mandatory) continue;

            slotUsed[e.sIdx] = true;
            volUsed[e.vIdx]++;
            totalScore += e.score;

            Volunteer v = volunteers.get(e.vIdx);
            ActivitySlot a = activities.get(e.sIdx);
            assignments.add(new AssignmentMappingDto(
                    v.getId(), v.getName(), a.getId(), a.getName(),
                    e.score, e.mandatory, a.getPriority(), "Assigned (Greedy)"
            ));
        }

        boolean mandatorySatisfied = true;
        for (int j = 0; j < S; j++) {
            boolean isMand = switch (config.getMandatoryPolicy()) {
                case ALL_MANDATORY -> true;
                case ALL_OPTIONAL -> false;
                case RESPECT_ACTIVITY_FLAGS -> activities.get(j).isMandatory();
            };
            if (isMand && !slotUsed[j]) {
                mandatorySatisfied = false;
                break;
            }
        }

        List<String> unassignedVols = new ArrayList<>();
        for (int i = 0; i < V; i++) {
            if (volUsed[i] == 0) unassignedVols.add(volunteers.get(i).getName());
        }

        List<String> unfilledSlots = new ArrayList<>();
        for (int j = 0; j < S; j++) {
            if (!slotUsed[j]) unfilledSlots.add(activities.get(j).getName());
        }

        long dpAdv = (dpFeasible && dpOptimalScore != null && mandatorySatisfied)
                ? (dpOptimalScore - totalScore)
                : 0L;

        String explanation;
        if (!mandatorySatisfied) {
            explanation = "Greedy heuristic failed to satisfy all mandatory slots because locally highest-scoring choices blocked required slots.";
        } else if (dpFeasible && dpOptimalScore != null && dpOptimalScore > totalScore) {
            explanation = String.format("Greedy heuristic scored %d, which is %d points lower than Bitmask DP's optimal score %d.",
                    totalScore, dpOptimalScore - totalScore, dpOptimalScore);
        } else if (dpFeasible && dpOptimalScore != null && dpOptimalScore.equals(totalScore)) {
            explanation = String.format("On this dataset, Greedy heuristic matched Bitmask DP's optimal score (%d), though Greedy has no optimality guarantee in general.", totalScore);
        } else {
            explanation = "Greedy heuristic completed with score " + totalScore + ".";
        }

        return new GreedyComparisonDto(
                mandatorySatisfied,
                totalScore,
                assignments.size(),
                assignments,
                unassignedVols,
                unfilledSlots,
                explanation,
                dpAdv
        );
    }
}
