# Test Cases & Validation — FestivalFlow

All 18 scenarios below are implemented in `TestLabService.java` (callable via `/api/tests/run-all` and the UI Test Lab), and core cases plus 50 randomized instances are verified in `BitmaskDpSolverTest.java` using JUnit 5 against `BruteForceReferenceSolver`.

| ID | Test Scenario | Dimensions / Policy | Expected Result | Verification Method |
|---|---|---|---|---|
| T01 | Normal Allocation | 3V × 3S, Mandatory | Feasible, Score = 28 | DP + Brute-Force |
| T02 | Competing Compatibility Scores | 2V × 2S, `[[10,9],[9,1]]` | DP = 18 (beats Greedy = 11) | DP + Brute-Force |
| T03 | Equal Scores | 3V × 3S, all 5 | Feasible, Score = 15 | DP + Brute-Force |
| T04 | Incompatible Pair | 2V × 2S, `(0,0)` blocked | Feasible, Score = 7 | DP + Brute-Force |
| T05 | More Volunteers Than Slots | 4V × 2S, Mandatory | Feasible, Score = 17, 2 unassigned | DP + Brute-Force |
| T06 | More Slots Than Volunteers | 2V × 4S, Optional | Feasible, Score = 17, 2 unfilled | DP + Brute-Force |
| T07 | Empty Volunteers | 0V × 2S, Mandatory | Infeasible | DP + Brute-Force |
| T08 | Empty Slots | 3V × 0S, Mandatory | Feasible, Score = 0 | DP + Brute-Force |
| T09 | Single Volunteer & Single Slot | 1V × 1S, Score 7 | Feasible, Score = 7 | DP + Brute-Force |
| T10 | Impossible Mandatory Allocation | 2V × 3S, Mandatory, cap=1 | Infeasible | DP + Brute-Force |
| T11 | Optional Unfilled Slots (Negative) | 2V × 2S, Optional | Feasible, Score = 8 (skips negatives) | DP + Brute-Force |
| T12 | All Negative Scores (Mandatory) | 2V × 2S, `[[-2,-5],[-4,-3]]` | Feasible, Score = -5 | DP + Brute-Force |
| T13 | All Zero Scores | 3V × 3S, all 0 | Feasible, Score = 0 | DP + Brute-Force |
| T14 | All Assignments Incompatible | 3V × 3S, all false | Infeasible | DP + Brute-Force |
| T15 | Large Valid Input | 12V × 12S (4,096 masks) | Feasible, Score = 120 | DP Execution |
| T16 | Invalid Input (>20 Slots) | 1V × 21S | `ValidationException` thrown | Guard Check |
| T17 | Multiple Optimal Solutions | 2V × 2S, `[[10,5],[10,5]]` | Feasible, Score = 15 | DP + Brute-Force |
| T18 | Multi-Slot Capacity | 2V × 4S, cap=2 | Feasible, Score = 34 | DP + Brute-Force |
