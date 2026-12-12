# Algorithm Design — Bitmask Dynamic Programming

## 1. State Compression via Bitmasks
Instead of storing a boolean array `boolean[S]` for which slots are occupied, we compress the subset into a single 32-bit integer `mask` in $[0, 2^S - 1]$:
- Bit $j$ is `1` if activity slot $j$ is assigned, `0` otherwise.
- Check if slot $j$ is free: `(mask & (1 << j)) == 0` in $O(1)$.
- Mark slot $j$ as assigned: `newMask = mask | (1 << j)` in $O(1)$.

## 2. DP State Definition
$$\text{DP}[i][\text{mask}] = \text{Maximum total compatibility score after processing volunteers } 0 \dots i-1 \text{ with exact slot subset } \text{mask} \text{ filled.}$$

- **Base Case:** $\text{DP}[0][0] = 0$; all $\text{DP}[0][\text{mask} \ne 0] = -\infty$ (`NEG_INF = Long.MIN_VALUE / 4`).
- Using `NEG_INF` instead of `0` or `-1` ensures negative compatibility scores are handled accurately without confusing valid negative totals with unreachable states.

## 3. State Transitions (Default 1-Slot-Per-Volunteer)
For each reachable state $(i, \text{mask})$:
1. **Skip Volunteer $i$:**
   $$\text{DP}[i+1][\text{mask}] = \max(\text{DP}[i+1][\text{mask}], \text{DP}[i][\text{mask}])$$
2. **Assign Volunteer $i$ to Eligible Free Slot $j$:**
   If `(mask & (1 << j)) == 0` and `compatible[i][j]`:
   $$\text{newMask} = \text{mask} \mid (1 \ll j)$$
   $$\text{DP}[i+1][\text{newMask}] = \max(\text{DP}[i+1][\text{newMask}], \text{DP}[i][\text{mask}] + C[i][j])$$

## 4. Generalized Multi-Slot Capacity (`maxSlotsPerVolunteer > 1`)
When a volunteer may handle up to $K > 1$ slots, we iterate over non-empty submasks `sub` of available compatible slots with `Integer.bitCount(sub) <= K`, transitioning to `mask | sub` with score $\text{DP}[i][\text{mask}] + \sum_{j \in \text{sub}} C[i][j]$.

## 5. Optimal Answer & Reconstruction
Let `mandatoryMask` have bit $j$ set iff slot $j$ is mandatory under the active policy.
The optimal score is:
$$\max_{\text{mask} : (\text{mask} \& \text{mandatoryMask}) == \text{mandatoryMask}} \text{DP}[V][\text{mask}]$$
Using `parentMask[i][mask]` and `chosenSlotsMask[i][mask]`, we backtrack from `i = V` down to `1` to reconstruct every `Volunteer -> Activity -> Score` mapping.
