# FestivalFlow — Live Presentation & Demo Script (7–10 Minutes)

1. **Introduction (1 min):**  
   Start on the **Landing Page** (`http://localhost:5173`). Explain Case Study #15: assigning festival volunteers to activity slots subject to compatibility scores and one-volunteer-per-slot constraints, and why Subset DP avoids duplicate $O(V!)$ exploration.

2. **Dashboard Overview (1 min):**  
   Click **Launch Dashboard**. Show the 8 live summary cards (8 volunteers, 8 slots, compatible/incompatible counts) and experience/policy charts. Point out the green "Java 21 Spring Boot Connected" indicator.

3. **Volunteers & Activities (1 min):**  
   Briefly open **Volunteers** (Atharva, Rahul, Priya, etc.) and **Activities** (Registration Desk, Stage Management, etc.). Highlight how each activity maps to a bit position (`1 << j`) and carries a Mandatory/Optional flag.

4. **Compatibility Matrix (1.5 min):**  
   Open **Compatibility Matrix**. Show how scores (e.g., 1–10) are distinct from the compatibility restriction toggle (`Ban` icon). Toggle one pair incompatible and restore it, then click **Generate Optimal Allocation**.

5. **Allocation Engine & Configuration (1 min):**  
   Open **Allocation Engine**. Explain the documented modeling assumption (`maxSlotsPerVolunteer = 1` default, configurable for multi-slot subsets) and show the measured Java execution statistics (execution time in ms, theoretical vs. reachable states, valid/rejected transitions).

6. **Interactive Bitmask DP Simulator (2.5 min — Core Highlight):**  
   Open **DP Simulator**.  
   - Filter to **Only DP Updates** or **All Transitions** and click **Next** / **Play Auto**.  
   - Point to the **Binary Mask** boxes flipping from `0` to `1` and the live bitwise arithmetic (`slotBit = 1 << j`, `mask & bit`, `mask | bit`).  
   - Switch the explanation panel between **Beginner**, **Technical**, and **Mathematical** modes.  
   - Scroll down to show the **Optimal Path Reconstruction** chain and the **DP Table Snapshot**.

7. **Results, Greedy Comparison & Exports (1 min):**  
   Open **Results & Analytics**. Show the reconstructed assignment table, the **Bitmask DP vs. Greedy Heuristic** chart, and click **Export CSV**.

8. **Complexity Analysis & Test Lab (1 min):**  
   Open **Complexity Analysis**, drag the **Slots (S)** slider to demonstrate $2^S$ exponential growth, then open **Test Lab** and click **Run All 18 Tests** to show all 18 scenarios passing with Brute-Force cross-verification.
