# Algorithm & System Flowchart — FestivalFlow

## Bitmask DP Solver Execution Flow

```mermaid
flowchart TD
    A["Start: Read V volunteers, S slots, C matrix, compat matrix, config"] --> B{"S > 20?"}
    B -- Yes --> C["Throw ValidationException (State Space Guard)"]
    B -- No --> D["Initialize dp[0..V][0..2^S-1] = NEG_INF, dp[0][0] = 0"]
    D --> E["Loop i = 0 to V - 1"]
    E --> F["Loop mask = 0 to 2^S - 1"]
    F --> G{"dp[i][mask] == NEG_INF?"}
    G -- Yes --> F
    G -- No --> H["Transition A: Skip volunteer i -> update dp[i+1][mask]"]
    H --> I["Transition B: For each slot j = 0 to S - 1"]
    I --> J{"(mask & (1<<j)) == 0 AND compat[i][j]?"}
    J -- No --> K["Record REJECTED event in trace"]
    J -- Yes --> L["newMask = mask | (1<<j), candidate = dp[i][mask] + C[i][j]"]
    L --> M["Update dp[i+1][newMask] & parentMask if better; record trace"]
    K --> F
    M --> F
    F --> N["Scan mask = 0..2^S-1 at row V where (mask & mandatoryMask) == mandatoryMask"]
    N --> O{"Feasible bestMask found?"}
    O -- No --> P["Return Infeasible Result"]
    O -- Yes --> Q["Backtrack i = V..1 via parentMask & chosenSlotsMask"]
    Q --> R["Return Optimal Score, Mapping, Greedy Comparison & Trace"]
```
