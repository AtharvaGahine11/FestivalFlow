# Complexity Analysis — FestivalFlow

## 1. Default 1-to-1 Model (`maxSlotsPerVolunteer = 1`)
- **Number of DP States:** $(V + 1) \times 2^S \implies O(V \cdot 2^S)$.
- **Transitions per State:** 1 skip transition + at most $S$ single-bit assignment checks $\implies O(S)$.
- **Total Time Complexity:** $O(V \cdot S \cdot 2^S)$.
- **Space Complexity:**
  - Full reconstruction table (`dp`, `parentMask`, `chosenSlotsMask`): $O(V \cdot 2^S)$ (16 bytes per state).
  - Rolling 2-row DP (score-only, without reconstruction): $O(2^S)$.

## 2. Generalized Multi-Slot Model (`maxSlotsPerVolunteer > 1`)
When each volunteer can take a subset of available slots, iterating over submasks of available slots across all masks yields a worst-case bound of:
$$\sum_{\text{mask}} 2^{S - |\text{mask}|} = 3^S$$
Thus, the generalized worst-case time complexity is $O(V \cdot 3^S)$.

## 3. Practical Scalability
| Activity Slots ($S$) | Masks ($2^S$) | States for $V=10$ | Est. Table Memory (16B/state) |
|---:|---:|---:|---:|
| 4 | 16 | 176 | 2.8 KB |
| 8 | 256 | 2,816 | 45.1 KB |
| 12 | 4,096 | 45,056 | 720.9 KB |
| 16 | 65,536 | 720,896 | 11.5 MB |
| 20 | 1,048,576 | 11,534,336 | 184.5 MB |

## 4. Limitations
Because the state space grows as $2^S$, Bitmask DP is ideal for $S \le 20$ operational activity slots. For $S > 20$, `BitmaskDpSolver` enforces a validation guard (`MAX_SUPPORTED_SLOTS = 20`) to prevent out-of-memory errors; larger instances would require Hungarian Algorithm / Min-Cost Max-Flow (for 1-to-1) or ILP.
