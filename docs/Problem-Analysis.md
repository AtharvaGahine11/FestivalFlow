# Problem Analysis — FestivalFlow (Case Study #15)

## 1. Official Problem Statement
An event organizer must assign volunteers to activity slots subject to compatibility scores and one-volunteer-per-slot constraints.

## 2. Real-World Context
During university cultural and technical festivals (e.g., Registration Desk, Stage Management, Photography, Crowd Control, Technical Support, Hospitality, Social Media, Logistics), coordinators face:
- Varying volunteer skillsets and suitability scores per slot.
- Hard compatibility restrictions (schedule clashes, missing certifications, or physical constraints).
- Mandatory operational slots that **must** be filled vs. optional slots that may remain unfilled if scores are negative or volunteers are scarce.

## 3. Mathematical Model
Let:
- $V$ = number of volunteers, indexed $i \in \{0, \dots, V-1\}$
- $S$ = number of activity slots, indexed $j \in \{0, \dots, S-1\}$
- $C[i][j] \in \mathbb{Z}$ = compatibility score of assigning volunteer $i$ to slot $j$ (may be positive, zero, or negative)
- $\text{compat}[i][j] \in \{\text{true}, \text{false}\}$ = eligibility flag
- $x[i][j] \in \{0, 1\}$ = binary decision variable

**Objective:** Maximize
$$\sum_{i=0}^{V-1} \sum_{j=0}^{S-1} C[i][j] \cdot x[i][j]$$

**Constraints:**
1. **One volunteer per slot:** $\sum_{i=0}^{V-1} x[i][j] \le 1$ (and $= 1$ if slot $j$ is mandatory).
2. **Volunteer capacity (default modeling assumption):** $\sum_{j=0}^{S-1} x[i][j] \le 1$ (configurable up to `maxSlotsPerVolunteer`).
3. **Compatibility restriction:** $\text{compat}[i][j] = \text{false} \implies x[i][j] = 0$.

## 4. Why Brute Force and Greedy Fail
- **Brute Force** checks permutations of volunteer assignments, incurring $O(S! / (S - V)!)$ work and repeatedly evaluating identical sets of occupied slots.
- **Greedy Heuristic** sorts edges by $C[i][j]$ descending and picks locally best pairs. On competing matrices like `[[10, 9], [9, 1]]`, Greedy picks $(0,0)=10$ and is forced into $(1,1)=1$ (total $11$), missing the global optimum $(0,1)+(1,0)=18$. Greedy can also fail mandatory-slot coverage.
- **Bitmask Subset DP** merges all assignment orderings that occupy the same slot subset into a single integer `mask`, guaranteeing global optimality.
