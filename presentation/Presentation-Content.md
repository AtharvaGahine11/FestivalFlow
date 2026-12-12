# FestivalFlow — Presentation Slides (15 Slides)

## Slide 1: Title Slide
**FestivalFlow: Intelligent Festival Volunteer Allocation Using Bitmask Dynamic Programming**  
DSA-III Case Study #15 • B.Tech CSE (2024–2028) • Semester V  
Stack: Java 21 (Spring Boot) + React 18 (Vite)

## Slide 2: Problem Statement
- Assign $V$ volunteers to $S$ festival activity slots.
- Maximize total compatibility score $C[i][j]$.
- Enforce **at most one volunteer per slot** and **compatibility restrictions**.

## Slide 3: Real-World Motivation
- University fests involve Registration, Stage Ops, Photography, Crowd Control, Tech Support, Hospitality, Social Media, and Logistics.
- Manual spreadsheets miss optimal pairings and accidentally violate restrictions or mandatory slot coverage.

## Slide 4: Project Objectives
1. Formulate the problem mathematically.
2. Implement Bitmask DP, Subset DP, and State Compression in Java 21.
3. Validate with normal, boundary, negative, infeasible, and brute-force-verified test cases.
4. Build an interactive web dashboard & live DP Simulator.

## Slide 5: Mathematical Formulation
- Objective: $\max \sum_{i,j} C[i][j] \cdot x[i][j]$
- Slot constraint: $\sum_i x[i][j] \le 1$ (mandatory slots $= 1$)
- Capacity assumption: $\sum_j x[i][j] \le 1$ (default, configurable)
- Compatibility: $\text{compat}[i][j] = \text{false} \implies x[i][j] = 0$

## Slide 6: Why Bitmask DP (Not Brute Force or Greedy)?
- **Brute Force:** $O(S! / (S-V)!)$ — repeats identical slot subsets.
- **Greedy Heuristic:** Locally best choices fail globally (e.g., `[[10,9],[9,1]]` gives 11 instead of 18).
- **Bitmask DP:** Merges equivalent slot subsets, guaranteeing global optimality.

## Slide 7: State Compression with Bitmasks
- Represent filled slots as a binary integer `mask` $\in [0, 2^S - 1]$.
- Example ($S=4$): `0000` (none) $\to$ `0001` (slot 0) $\to$ `0011` (slots 0,1) $\to$ `1111` (all).
- Check free slot: `(mask & (1 << j)) == 0` in $O(1)$.
- Set slot: `mask | (1 << j)` in $O(1)$.

## Slide 8: DP State & Transitions
- State: `DP[i][mask]` = max score after $i$ volunteers with slot subset `mask`.
- Base: `DP[0][0] = 0`, others `NEG_INF`.
- Skip: `DP[i+1][mask] = max(..., DP[i][mask])`
- Assign: `DP[i+1][mask | (1<<j)] = max(..., DP[i][mask] + C[i][j])`

## Slide 9: System Architecture
- React 18 Dashboard $\leftrightarrow$ REST API (`/api/*`) $\leftrightarrow$ Spring Boot Controllers $\leftrightarrow$ Service Layer $\leftrightarrow$ Java 21 `BitmaskDpSolver`.
- Single source of truth in Java; real execution traces streamed to React.

## Slide 10: Application Dashboard
- Live KPI cards (Volunteers, Slots, Compatible/Incompatible Pairs, Optimal Score, Reachable States).
- Interactive Volunteer & Activity CRUD with validation.

## Slide 11: Compatibility Matrix
- Interactive $V \times S$ grid separating **Compatibility Score** from **Eligibility Flag**.
- Highlights best scores and restricted pairs; triggers Java solver directly.

## Slide 12: Live Interactive DP Simulator
- Step-by-step playback of real Java trace events.
- Shows Binary Mask bits, `<<`, `&`, `|` calculations, DP table cells, and Beginner/Technical/Mathematical explanations.

## Slide 13: Optimal Assignment Results & Greedy Comparison
- Reconstructs `Volunteer -> Activity -> Score` via `parentMask`.
- Quantifies DP advantage over independent Greedy heuristic + CSV/JSON/Print export.

## Slide 14: Complexity Analysis & Testing
- Default 1-to-1: $O(V \cdot S \cdot 2^S)$ time, $O(V \cdot 2^S)$ space.
- Multi-slot: $O(V \cdot 3^S)$ worst-case.
- 10 JUnit 5 tests (50 randomized brute-force comparisons) + 18 Test Lab scenarios passing.

## Slide 15: Conclusion & Future Scope
- Combines exact DSA-III optimization with an intuitive educational simulator.
- Future: Persistent database + Hungarian/MCMF fallback for $S > 20$.
