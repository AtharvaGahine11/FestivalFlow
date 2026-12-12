# FestivalFlow — University Project Report

---

## 1. Cover Page
- **Project Name:** FestivalFlow
- **Full Title:** Intelligent Festival Volunteer Allocation Using Bitmask Dynamic Programming
- **Course:** Data Structures and Algorithms - III (DSA-III)
- **Case Study Number:** 15
- **Academic Batch:** B.Tech CSE 2024–2028 (Semester V)
- **Primary Technology:** Java 21 (Spring Boot 3.3.5) & React 18 (Vite)

---

## 2. Abstract
FestivalFlow is a full-stack educational and operational web platform designed to solve the festival volunteer allocation problem using **Bitmask Dynamic Programming (Subset DP with State Compression)**. Given $V$ volunteers, $S$ activity slots, a compatibility score matrix $C[i][j]$, and binary eligibility restrictions, the system computes the globally optimal assignment that maximizes total compatibility while respecting one-volunteer-per-slot and mandatory-slot constraints. Unlike static CLI programs, FestivalFlow exposes a Java 21 Spring Boot REST API and an interactive React dashboard featuring a live **Bitmask DP Simulator** that visualizes real backend execution traces step by step.

---

## 3. Introduction
Organizing university festivals requires matching volunteers with diverse skills to operational activity slots (Registration, Stage Management, Photography, Crowd Control, Technical Support, Hospitality, Social Media, Logistics). Manual assignment is error-prone, while naive greedy heuristics often produce suboptimal totals or leave mandatory slots uncovered. FestivalFlow bridges algorithmic theory and real-world software engineering by implementing an exact Bitmask DP solver in Java 21 paired with an interactive educational visualizer.

---

## 4. Problem Statement
An event organizer must assign volunteers to activity slots subject to compatibility scores and one-volunteer-per-slot constraints.

---

## 5. Objectives
1. Model the real-world festival volunteer allocation problem mathematically.
2. Implement **Bitmask Dynamic Programming**, **Subset DP**, and **State Compression** manually in Java 21.
3. Validate correctness across normal, boundary, negative-score, infeasible, and large-input cases, including brute-force cross-validation.
4. Analyze time and space complexity ($O(V \cdot S \cdot 2^S)$ default, $O(V \cdot 3^S)$ multi-slot) and document practical limitations.
5. Build an interactive web dashboard and DP Simulator so evaluators can observe the algorithm's internal execution without reading source code.

---

## 6. Scope
- **In Scope:** In-memory festival/volunteer/activity management, compatibility matrix editing, configurable allocation policies, exact Java Bitmask DP solver, greedy baseline comparison, step-by-step DP simulator, complexity explorer, 18-scenario Test Lab, and CSV/JSON exports.
- **Out of Scope (Initial Version):** Persistent SQL database and multi-user authentication (architected for future addition).

---

## 7. Real-World Application
Applicable to university fests, hackathons, conferences, sports meets, and disaster-relief shift scheduling where small-to-medium teams ($S \le 20$ critical slots) require optimal, constraint-aware staffing.

---

## 8. System Requirements
- **Hardware:** 8 GB RAM, Apple Silicon / x86_64 processor.
- **Software:** macOS, OpenJDK 21, Apache Maven 3.10+, Node.js 18+, modern browser (Chrome/Safari/Firefox).

---

## 9. Technology Stack
- **Backend:** Java 21, Spring Boot 3.3.5 (`spring-boot-starter-web`, `spring-boot-starter-validation`), JUnit 5, MockMvc.
- **Frontend:** React 18.3, Vite 5.4, React Router 6, Recharts, Lucide Icons, Modern CSS (`light-dark()`, native `<dialog>`).

---

## 10. System Architecture
```text
React Dashboard (Port 5173) -> Vite Proxy (/api) -> Spring Boot Controllers (Port 8080)
  -> Service Layer (FestivalDataService, AllocationService, TestLabService, ComplexityAnalysisService)
  -> Algorithm Engine (BitmaskDpSolver, GreedyBaselineSolver, BruteForceReferenceSolver)
```
The Java backend is the single source of truth for all optimization, state counting, and trace generation.

---

## 11. Problem Analysis
See [Problem-Analysis.md](./Problem-Analysis.md). Key insight: different volunteer assignment orderings that fill the same slot subset represent the same subproblem, making Subset DP ideal.

---

## 12. Mathematical Model
Maximize $\sum_{i=0}^{V-1} \sum_{j=0}^{S-1} C[i][j] \cdot x[i][j]$ subject to $\sum_i x[i][j] \le 1$ (equality for mandatory slots), $\sum_j x[i][j] \le \text{maxCap}$, $\text{compat}[i][j] = \text{false} \implies x[i][j] = 0$, and $x[i][j] \in \{0, 1\}$.

---

## 13. Assumptions and Constraints
- **Documented Modeling Assumption:** The university problem specifies at most one volunteer per slot. FestivalFlow defaults to `maxSlotsPerVolunteer = 1` (1-to-1 matching) and allows configuring multi-slot capacity.
- **Compatibility vs. Score:** Eligibility (`compatible`) is stored separately from `score`, allowing negative scores on eligible pairs without conflating them with forbidden pairs.

---

## 14. Algorithm Selection Justification
Subset DP handles combinatorial assignment choices while avoiding duplicate $O(V!)$ exploration of the same selected-slot set, and guarantees global optimality unlike Greedy heuristics.

---

## 15–17. Bitmask DP, Subset DP & State Compression
A subset of $S$ activity slots is compressed into an integer `mask` $\in [0, 2^S - 1]$. Bit $j$ is `1` iff slot $j$ is occupied. Bitwise `AND` (`mask & (1 << j)`) checks occupancy in $O(1)$, and bitwise `OR` (`mask | (1 << j)`) sets occupancy in $O(1)$.

---

## 18. Algorithm Pseudocode
See [Pseudocode.md](./Pseudocode.md).

---

## 19. Flowchart
See [Flowchart.md](./Flowchart.md).

---

## 20. Backend Architecture
- `com.festivalflow.algorithm`: `BitmaskDpSolver`, `GreedyBaselineSolver`, `BruteForceReferenceSolver`.
- `com.festivalflow.service`: `FestivalDataService`, `AllocationService`, `ComplexityAnalysisService`, `TestLabService`.
- `com.festivalflow.controller`: `FestivalController`, `VolunteerController`, `ActivityController`, `CompatibilityController`, `AllocationController`.
- `com.festivalflow.exception`: `GlobalExceptionHandler`, `ResourceNotFoundException`, `ValidationException`.

---

## 21. Frontend Architecture
Modular React SPA with `FestivalContext` for shared state, `DashboardLayout` with 10 navigation views, native `<dialog>` modals, `ConfirmDialog`, `ToastProvider`, `ErrorBoundary`, and `api.js` REST client.

---

## 22. API Design
See [API-Documentation.md](./API-Documentation.md).

---

## 23. Implementation Details
- `NEG_INF = Long.MIN_VALUE / 4` safely isolates unreachable states from negative compatibility scores.
- `parentMask[][]` and `chosenSlotsMask[][]` enable exact path reconstruction.
- `DpTraceEventDto` captures real transition decisions (`SKIP`, `ASSIGN`, `MULTI_ASSIGN`, `REJECTED_OCCUPIED`, `REJECTED_INCOMPATIBLE`) up to `maxTraceEvents`.

---

## 24. Dashboard Features
1. Landing Page, 2. Overview (8 live stat cards + charts), 3. Volunteers CRUD, 4. Activities CRUD, 5. Compatibility Matrix, 6. Allocation Engine & Config, 7. DP Simulator, 8. Results & Analytics (CSV/JSON/Print), 9. Complexity Analysis, 10. Test Lab, 11. Documentation.

---

## 25. DP Simulator
Visualizes binary slot bits, live bitwise `<<`, `&`, `|` arithmetic, `DP[i][mask]` table cells, step-by-step playback controls, state transition cards, predecessor chain reconstruction, and Beginner/Technical/Mathematical explanations.

---

## 26–27. Sample Inputs & Outputs
Included in `samples/normal-input.json` (score 28), `samples/restricted-input.json` (score 25), `samples/impossible-input.json` (infeasible), plus the preloaded 8×8 `UtsavTech` festival dataset.

---

## 28. Testing
- **JUnit 5 Suite (`BitmaskDpSolverTest`, `AllocationControllerIntegrationTest`):** 10 test methods including 50 randomized trials cross-validated against `BruteForceReferenceSolver` — **10/10 passed**.
- **Interactive Test Lab (`TestLabService`):** 18 scenarios (`T01`–`T18`) covering normal, boundary, negative, infeasible, scale (12×12), validation (>20 slots), and multi-capacity cases.

---

## 29. Correctness Proof
By induction on volunteer index $i$: Base case $\text{DP}[0][0] = 0$ is exact; inductive step takes the maximum over all valid skip and assignment transitions from row $i$ to row $i+1$; final filtering by `(mask & mandatoryMask) == mandatoryMask` guarantees the exact constrained optimum.

---

## 30–32. State Count, Complexity & Performance Results
- Theoretical states: $(V+1) \cdot 2^S$.
- Default 1-to-1 time: $O(V \cdot S \cdot 2^S)$; space: $O(V \cdot 2^S)$ (or $O(2^S)$ rolling).
- Multi-slot time: $O(V \cdot 3^S)$ worst-case.
- Actual measured runtime on 8×8 demo dataset and 12×12 scale test (`T15`) completes in single-digit milliseconds on Java 21.

---

## 33. Limitations
Exponential $2^S$ growth restricts Bitmask DP to $S \le 20$ activity slots; in-memory storage resets on server restart.

---

## 34. Future Scope
PostgreSQL/JPA persistence, Hungarian/Min-Cost Max-Flow fallback for $S > 20$, and multi-festival role-based access control.

---

## 35. Conclusion
FestivalFlow successfully demonstrates how Bitmask Dynamic Programming, Subset DP, and State Compression solve real-world festival volunteer allocation with mathematical optimality and transparent educational visualization.

---

## 36. References
1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. *Introduction to Algorithms* (4th ed.). MIT Press.
2. Halim, S., & Halim, F. *Competitive Programming 4* (Bitmask & Subset DP).
3. Spring Boot 3.3 Documentation — `spring.io/projects/spring-boot`.
4. React 18 & Vite Documentation — `react.dev`, `vitejs.dev`.
