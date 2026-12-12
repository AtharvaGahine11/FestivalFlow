package com.festivalflow.service;

import com.festivalflow.dto.AllocationStatisticsDto;
import com.festivalflow.dto.ComplexityAnalysisDto;
import com.festivalflow.model.AllocationConfig;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ComplexityAnalysisService {

    private final FestivalDataService dataService;
    private final AllocationService allocationService;

    public ComplexityAnalysisService(FestivalDataService dataService, AllocationService allocationService) {
        this.dataService = dataService;
        this.allocationService = allocationService;
    }

    public ComplexityAnalysisDto analyze(Integer overrideV, Integer overrideS, Integer overrideCap) {
        int V = overrideV != null ? Math.max(0, overrideV) : dataService.getVolunteers().size();
        int S = overrideS != null ? Math.max(0, Math.min(20, overrideS)) : dataService.getActivities().size();
        AllocationConfig cfg = dataService.getConfig();
        int maxCap = overrideCap != null ? Math.max(1, overrideCap) : cfg.getMaxSlotsPerVolunteer();

        long stateSpace = (long) (V + 1) * (1L << S);
        long transitions = maxCap == 1
                ? (long) V * (S + 1L) * (1L << S)
                : (long) V * pow3(S);
        long estBytes = stateSpace * 16L;

        String timeFormula = maxCap == 1 ? "O(V · S · 2^S)" : "O(V · 3^S)";
        String spaceFormula = "O(V · 2^S) with reconstruction (or O(2^S) rolling array for score only)";
        String generalizedNote = maxCap == 1
                ? "Default 1-slot-per-volunteer model: each reachable state (i, mask) expands 1 skip transition and at most S single-bit assignment transitions."
                : "Generalized multi-slot model (cap=" + maxCap + "): each volunteer may take a subset of available compatible slots, yielding O(V · 3^S) worst-case subset transitions.";

        List<ComplexityAnalysisDto.ComplexityCurvePoint> curve = new ArrayList<>();
        int maxCurveS = Math.min(16, Math.max(10, S));
        for (int s = 1; s <= maxCurveS; s++) {
            long st = (long) (V + 1) * (1L << s);
            long tr = maxCap == 1 ? (long) V * (s + 1L) * (1L << s) : (long) V * pow3(s);
            curve.add(new ComplexityAnalysisDto.ComplexityCurvePoint(s, st, tr, st * 16L));
        }

        AllocationStatisticsDto latestStats = allocationService.hasLatestResult()
                ? allocationService.getLatestResult().statistics()
                : null;

        return new ComplexityAnalysisDto(
                V, S, maxCap, stateSpace, transitions, estBytes,
                timeFormula, spaceFormula, generalizedNote, latestStats, curve
        );
    }

    private long pow3(int exp) {
        long res = 1;
        for (int i = 0; i < exp && res < 1_000_000_000_000L; i++) {
            res *= 3;
        }
        return res;
    }
}
