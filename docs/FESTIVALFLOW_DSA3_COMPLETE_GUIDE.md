# FESTIVALFLOW — COMPLETE DSA-III PROJECT DOCUMENTATION & BEGINNER-FRIENDLY GUIDE

**Course:** Data Structures and Algorithms – III (DSA-III) • Case Study #15  
**Project Name:** FestivalFlow — Intelligent Festival Operations & Volunteer Management Platform  
**Tagline:** *Where Every Moment Finds Its People.*  
**Core Algorithm:** Bitmask Dynamic Programming & Subset State Compression (Java 21)  
**Full Stack:** Java 21 (Spring Boot 3.3.5, Spring Security + JWT, Spring Data JPA, Flyway, H2/PostgreSQL, ZXing, OpenPDF) + React 18 (Vite, Framer Motion, Recharts, Lucide React)

---

## Table of Contents

1. [Project Overview & Verified Tech Stack](#1-project-overview--verified-tech-stack)
2. [The Original DSA-III Problem Statement](#2-the-original-dsa-iii-problem-statement)
3. [Main Focus: Bitmask Dynamic Programming (From Absolute Basics)](#3-main-focus-bitmask-dynamic-programming-from-absolute-basics)
4. [Subset Dynamic Programming](#4-subset-dynamic-programming)
5. [Complete Algorithm Dry Run (3 Volunteers × 3 Activities)](#5-complete-algorithm-dry-run-3-volunteers--3-activities)
6. [Time and Space Complexity Analysis](#6-time-and-space-complexity-analysis)
7. [Complete FestivalFlow Application Explanation](#7-complete-festivalflow-application-explanation)
8. [Codebase Explanation: Folder Tree & Important Files](#8-codebase-explanation-folder-tree--important-files)
9. [How the Complete System Connects](#9-how-the-complete-system-connects)
10. [Practical Real-World Examples](#10-practical-real-world-examples)
11. [DSA-III Viva Preparation (36 Questions & Answers)](#11-dsa-iii-viva-preparation-36-questions--answers)
12. [Personal Learning Guide: How I Should Explain My Project to My Professor](#12-personal-learning-guide-how-i-should-explain-my-project-to-my-professor)
13. [Glossary of Key Terms & Final Revision Notes](#13-glossary-of-key-terms--final-revision-notes)

---

## 1. Project Overview & Verified Tech Stack

**FestivalFlow** is a full-stack festival operations and volunteer management platform built around a **DSA-III Case Study (#15)** problem: *assigning volunteers to festival activity slots to maximize total compatibility while respecting eligibility rules and mandatory slots*.

### Verified Technologies (Directly Inspected from `backend/pom.xml` & `frontend/package.json`)

| Layer | Technology | Version / Purpose |
|---|---|---|
| **Backend Language** | Java | Java 21 |
| **Backend Framework** | Spring Boot | `3.3.5` (`spring-boot-starter-web`, `data-jpa`, `security`, `validation`) |
| **Database & Migrations** | H2 (in-memory PostgreSQL mode) / PostgreSQL + Flyway | Zero-config H2 by default; `postgres` profile supported; Flyway `V1` & `V2` |
| **Authentication** | JWT (`jjwt` `0.12.6`) + BCrypt | Stateless role-based access (`ROLE_ADMIN`, `ROLE_TEAM_LEADER`, `ROLE_VOLUNTEER`) |
| **PDF & QR Generation** | OpenPDF `2.0.3` + Google ZXing `3.5.3` | Landscape A4 PDF certificates + QR check-in/verification codes |
| **Frontend Library** | React `18.3.1` + Vite `5.4.11` | Fast SPA with `react-router-dom` `6.28.0` |
| **UI, Charts & Motion** | Framer Motion `15.0.1`, Recharts `2.13.3`, Lucide React `0.460.0` | Animations, live charts, icons, Web Audio API sound lounge |
| **Testing** | JUnit 5 + Spring Boot Test + MockMvc | Automated unit & integration tests (`14/14` passing) |

---

## 2. The Original DSA-III Problem Statement

From `docs/Problem-Analysis.md` (Case Study #15):

> **Official Problem Statement:**  
> *An event organizer must assign volunteers to activity slots subject to compatibility scores and one-volunteer-per-slot constraints.*

### Explained in Simple English

1. **What problem were we asked to solve?**  
   Imagine organizing a big college festival with several jobs (like *Registration Desk*, *Stage Management*, *Photography*, *Crowd Control*, *Technical Support*). You have a group of student volunteers. Each volunteer is good at different things. You need to decide **who goes to which job** so the festival runs as smoothly as possible.

2. **Why does volunteer allocation become difficult?**  
   If Volunteer A is great at *Registration* (score 9) and *Stage* (score 8), and Volunteer B is great at *Registration* (score 9) but terrible at *Stage* (score 1), giving Volunteer A *Registration* just because 9 is high forces Volunteer B onto *Stage* (score 1), giving a poor total of `9 + 1 = 10`. Instead, giving Volunteer B *Registration* (9) and Volunteer A *Stage* (8) gives `9 + 8 = 17`! With more volunteers and activities, checking every combination by hand becomes confusing and error-prone.

3. **What are volunteers?**  
   Volunteers are the people helping run the event (`Volunteer` model / `volunteers` table). In FestivalFlow, the default seeded dataset has **8 original volunteers** (`v1`–`v8`: Atharva, Rahul, Priya, Aditya, Sneha, Neha, Arjun, Riya).

4. **What are activities?**  
   Activities (or *activity slots*, `ActivitySlot` / `activities` table) are the jobs or stations that need to be staffed—such as *Registration Desk*, *Stage Management*, *Photography*, *Crowd Management*, *Technical Support*, *Hospitality*, *Social Media Coverage*, and *Logistics*.

5. **What is compatibility between a volunteer and an activity?**  
   - **Compatibility Score (`C[i][j]`):** A number (integer) measuring how well volunteer `i` fits activity `j`.
   - **Eligibility Flag (`compatible[i][j]`):** A `true`/`false` switch indicating whether volunteer `i` is allowed to do activity `j` (for example, if they have a schedule clash or lack a required skill, it is `false`).

6. **What does an allocation mean?**  
   An **allocation** is a final matching (mapping) of volunteers to activity slots—e.g., *Atharva → Technical Support*, *Rahul → Stage Management*, *Priya → Photography*.

7. **What constraints must be satisfied?**  
   - **One volunteer per activity slot:** An activity slot cannot be assigned to two volunteers at the same time.
   - **Volunteer capacity:** By default, each volunteer takes at most 1 activity slot (`maxSlotsPerVolunteer = 1`, configurable higher in `AllocationConfig`).
   - **Compatibility restriction:** If `compatible[i][j] == false`, volunteer `i` cannot be assigned to activity `j`.
   - **Mandatory slots:** Activities marked `mandatory = true` (under `RESPECT_ACTIVITY_FLAGS`) **must** be filled; otherwise the allocation is marked *infeasible*.

8. **What is the objective of the allocation algorithm?**  
   Maximize the **total compatibility score** across all assigned `(volunteer, activity)` pairs while satisfying all constraints above.

9. **Why is an ordinary manual or greedy approach insufficient?**  
   - **Manual assignment** misses better global combinations and easily breaks when someone is incompatible.
   - **Greedy approach** (`GreedyBaselineSolver.java`) simply picks the highest single score first. On competing scores like `[[10, 9], [9, 1]]`, Greedy picks `10` first and gets stuck with `1` (total `11`), missing the global optimum `9 + 9 = 18`. Greedy can also fail to fill mandatory slots.
   - **Brute Force** (`BruteForceReferenceSolver.java`) tries every possible permutation, which explodes factorially (`O(S! / (S-V)!)`) as the festival grows.

10. **How does the Academic DSA Problem, Java Solution, and Web App connect?**
    - **Academic DSA Problem:** Abstract bipartite matching / subset assignment with binary bitmasks.
    - **Java Algorithmic Solution:** `BitmaskDpSolver.java` solves it to guaranteed mathematical optimality and records every DP table cell and step trace.
    - **Complete FestivalFlow Web App:** Organizers manage real volunteers, activities, and compatibility scores in React, click **Generate Optimal Allocation**, and Java runs `BitmaskDpSolver` + `GreedyBaselineSolver` and saves the winning assignments to the SQL database.

---

## 3. Main Focus: Bitmask Dynamic Programming (From Absolute Basics)

### A. What is Dynamic Programming (DP)?

Think of **Dynamic Programming** as **solving a big puzzle by solving tiny pieces first and writing down the answers so you never solve the same piece twice**.

- **Problem:** Assign `V` volunteers to `S` activities for the highest total score.
- **Smaller Subproblem:** *"Suppose we have only looked at the first `i` volunteers, and the set of activities already taken is `mask`. What is the best score possible so far?"*
- **State (`DP[i][mask]`):** A snapshot of where we are: `i` = how many volunteers we have processed so far, `mask` = which activities are already taken.
- **Transition:** Moving from volunteer `i` to volunteer `i + 1` by making a decision (either **Skip** volunteer `i` or **Assign** volunteer `i` to an available activity).
- **Tabulation (Bottom-Up DP):** Filling a 2D table `dp[i][mask]` row by row from `i = 0` up to `i = V`. **Our Java code (`BitmaskDpSolver.java`) uses Tabulation!**
- **Memoization (Top-Down DP):** Recursion with a cache. (Our code uses tabulation instead so it can easily inspect every row and build the Simulator DP table.)
- **Why DP is useful:** Many different assignment orders lead to the *exact same* set of occupied activities after `i` volunteers. Instead of exploring all those duplicate paths separately like Brute Force, DP keeps only the **single best score** for `(i, mask)`!

---

### B. What is Bitmasking?

Computers store numbers in **binary**—sequences of `0`s and `1`s called **bits**.

- A **bit** is a tiny switch: `0` (OFF / Empty) or `1` (ON / Filled).
- A **bitmask** uses one integer's bits to represent a whole checklist of `true/false` items!

Suppose we have **3 activities**:
- Bit `0` (rightmost): **Registration**
- Bit `1` (middle): **Stage**
- Bit `2` (leftmost): **Photography**

| Binary Mask | Decimal Value | Meaning |
|---|---|---|
| `000` | `0` | No activities assigned yet |
| `001` | `1` | Only **Registration** (bit 0) assigned |
| `010` | `2` | Only **Stage** (bit 1) assigned |
| `011` | `3` | **Registration** + **Stage** assigned |
| `100` | `4` | Only **Photography** (bit 2) assigned |
| `111` | `7` | **All 3** activities assigned |

#### The 3 Bitwise Operators You Need to Know

1. **Left Shift (`1 << j`) — "Point to activity `j`"**  
   Shifts the number `1` left by `j` positions:
   - `1 << 0` = `001` (decimal `1`) → Activity 0
   - `1 << 1` = `010` (decimal `2`) → Activity 1
   - `1 << 2` = `100` (decimal `4`) → Activity 2

2. **Bitwise AND (`mask & (1 << j)`) — "Check if activity `j` is already taken"**  
   `&` returns `1` only if *both* bits are `1`:
   - Suppose `mask = 011` (Registration + Stage taken).
   - Check Stage (`j = 1`): `011 & 010 = 010` (non-zero → **already taken!**).
   - Check Photography (`j = 2`): `011 & 100 = 000` (zero → **free!**).

3. **Bitwise OR (`mask | (1 << j)`) — "Mark activity `j` as taken"**  
   `|` turns a bit ON if *either* bit is `1`:
   - Suppose `mask = 011` and we assign Photography (`j = 2`):
   - `011 | 100 = 111`! Now all 3 activities are marked as taken.

---

### C. Why Did We Use Bitmask DP in FestivalFlow?

1. **No duplicate activity assignments:** Checking `(mask & (1 << j)) != 0` takes 1 CPU instruction—instant!
2. **State compression:** Instead of storing an array or `Set<String>` of assigned activities inside every DP state, we store **one single `int mask`**.
3. **Avoids recomputing identical subproblems:** Whether Volunteer 1 took Registration and Volunteer 2 took Stage, or Volunteer 1 took Stage and Volunteer 2 took Registration, both end up at `dp[2][011]`. DP keeps only the higher score!

---

### D. Explaining Our Actual Java Implementation (`BitmaskDpSolver.java`)

Let's walk through the real code inside `backend/src/main/java/com/festivalflow/algorithm/BitmaskDpSolver.java`.

#### 1. Key Constants & Safety Guard (Lines 23–45)
```java
public static final long NEG_INF = Long.MIN_VALUE / 4;
public static final int MAX_SUPPORTED_SLOTS = 20;
```
- `NEG_INF` represents *"this state is impossible / unreachable so far."*
- `MAX_SUPPORTED_SLOTS = 20` prevents `2^S` from overflowing memory (`2^20 = 1,048,576` masks). If `S > 20`, `solve()` throws a `ValidationException`.

#### 2. DP Table & Reconstruction Arrays (Lines 47–61)
```java
int totalMasks = 1 << S;
int mandatoryMask = computeMandatoryMask(activities, config.getMandatoryPolicy());

long[][] dp = new long[V + 1][totalMasks];
int[][] parentMask = new int[V + 1][totalMasks];
int[][] chosenSlotsMask = new int[V + 1][totalMasks];
```
- `totalMasks = 1 << S`: If `S = 8` activities, `totalMasks = 256`.
- `mandatoryMask`: A bitmask where bit `j` is `1` if activity `j` is mandatory.
- `dp[i][mask]`: Best score after considering volunteers `0 .. i-1` with occupied activity subset `mask`.
- `parentMask[i][mask]`: Stores what `mask` was **before** volunteer `i-1` was processed (so we can walk backward at the end!).
- `chosenSlotsMask[i][mask]`: Stores which activity bit(s) volunteer `i-1` took (`0` if skipped).
- **Base case:** `dp[0][0] = 0L;` (0 volunteers processed, 0 activities taken, score = `0`). All other cells start at `NEG_INF`.

#### 3. Transition A: Skip Volunteer `i` (Lines 85–95)
```java
boolean skipUpdated = isBetterTransition(
        currentScore, dp[i + 1][mask],
        mask, mask, activities, config.getTieBreakingPolicy(), true
);
if (skipUpdated) {
    dp[i + 1][mask] = currentScore;
    parentMask[i + 1][mask] = mask;
    chosenSlotsMask[i + 1][mask] = 0;
}
```
- Volunteer `i` is kept in reserve (`chosenSlotsMask = 0`). The occupied `mask` stays unchanged and `currentScore` carries forward to row `i + 1`.

#### 4. Transition B: Assign Volunteer `i` (Lines 130–213)
When `maxCap == 1` (each volunteer takes at most 1 activity):
```java
for (int j = 0; j < S; j++) {
    ActivitySlot slot = activities.get(j);
    int bit = 1 << j;

    if ((mask & bit) != 0) {
        // Slot j is already occupied -> REJECTED_OCCUPIED
        continue;
    }
    if (!compatible[i][j]) {
        // Volunteer i is not eligible for slot j -> REJECTED_INCOMPATIBLE
        continue;
    }

    int newMask = mask | bit;
    int edgeScore = scores[i][j];
    long candidate = currentScore + edgeScore;
    ...
    if (updated) {
        dp[i + 1][newMask] = candidate;
        parentMask[i + 1][newMask] = mask;
        chosenSlotsMask[i + 1][newMask] = bit;
    }
}
```
- Checks if slot `j` is free (`(mask & bit) == 0`) and compatible (`compatible[i][j]`).
- Turns on bit `j` using `newMask = mask | bit`.
- Adds `scores[i][j]` to `currentScore` and updates `dp[i + 1][newMask]` if `isBetterTransition(...)` returns `true`.

#### 5. Selecting the Best Valid Final Mask (Lines 275–288)
```java
int bestMask = -1;
long bestScore = NEG_INF;
for (int mask = 0; mask < totalMasks; mask++) {
    if (dp[V][mask] == NEG_INF) continue;
    if ((mask & mandatoryMask) != mandatoryMask) continue;

    if (bestMask == -1 || isBetterFinalMask(
            dp[V][mask], bestScore, mask, bestMask, activities, config.getTieBreakingPolicy())) {
        bestScore = dp[V][mask];
        bestMask = mask;
    }
}
boolean feasible = (bestMask != -1);
```
- Look at `(mask & mandatoryMask) != mandatoryMask`: this single bitwise check verifies that **every mandatory activity bit is `1`** in `mask`!
- If no reachable mask satisfies all mandatory slots, `bestMask == -1` and `feasible = false`.

#### 6. Reconstructing the Final Assignment (Lines 305–359)
```java
int currMask = bestMask;
for (int i = V; i >= 1; i--) {
    pathMasks[i] = currMask;
    pathChosen[i] = chosenSlotsMask[i][currMask];
    currMask = parentMask[i][currMask];
}
```
- Starting from `dp[V][bestMask]`, we follow `parentMask` backward down to row `0`, reading `chosenSlotsMask[i][currMask]` at each volunteer to build the exact `assignments` list and `optimalPath` trace.

#### Summary Table of Methods in `BitmaskDpSolver.java`

| Method Name | Inputs | Returns | Purpose |
|---|---|---|---|
| `solve(...)` | `runId`, `festivalName`, `volunteers`, `activities`, `scores`, `compatible`, `config` | `AllocationResultDto` | Runs full Bitmask/Subset DP, reconstructs optimal assignments, builds DP table & trace |
| `computeMandatoryMask(...)` | `activities`, `MandatoryPolicy` | `int` bitmask | Builds bitmask with `1` at every mandatory slot position |
| `isSlotMandatory(...)` | `ActivitySlot`, `MandatoryPolicy` | `boolean` | Checks if a slot is mandatory under `ALL_MANDATORY`, `ALL_OPTIONAL`, or `RESPECT_ACTIVITY_FLAGS` |
| `isBetterTransition(...)` | candidate & existing scores/masks, `TieBreakingPolicy`, `isSkip` | `boolean` | Decides if a new DP transition beats the current stored value |
| `isBetterFinalMask(...)` | candidate & best final scores/masks, `TieBreakingPolicy` | `boolean` | Compares final masks at row `V` |
| `breakTie(...)` | `candidateMask`, `existingMask`, `activities`, `TieBreakingPolicy` | `boolean` | Breaks score ties by slot count (`Integer.bitCount`), priority sum, or first found |
| `prioritySum(...)` | `mask`, `activities` | `int` | Sums priorities of all slots with bit `1` in `mask` |
| `toBinary(mask, slots)` | `int mask`, `int slots` | `String` | Formats an integer bitmask as a zero-padded binary string (e.g. `0101`) |

---

## 4. Subset Dynamic Programming

### What is a Set and a Subset?
- A **set** is a collection of unique items, e.g., all 3 activities `{Registration, Stage, Photography}`.
- A **subset** is any smaller selection from that set—including empty `{}`, `{Registration}`, `{Stage, Photography}`, or `{Registration, Stage, Photography}`. With `S` activities, there are `2^S` possible subsets.
- A **subset mask** is simply an integer whose `1` bits mark which items belong to the subset.

### How Subset DP & Bitmask DP Relate in FestivalFlow

In our codebase, **Subset DP is NOT a separate class**—it is **built directly into `BitmaskDpSolver.java`** in two ways:
1. **Subset State Representation (always active):** Every `dp[i][mask]` state represents the optimal score for occupying the exact **subset** `mask` of activities.
2. **Submask Enumeration for Multi-Slot Capacity (`maxCap > 1`, lines 214–269):** When an organizer allows a volunteer to handle multiple slots (`maxSlotsPerVolunteer > 1`), `BitmaskDpSolver.java` collects all free & compatible slots for volunteer `i` into `availableCompatMask`, and then iterates over **every non-empty subset (`sub`)** of those slots using classic submask enumeration:
   ```java
   for (int sub = availableCompatMask; sub > 0; sub = (sub - 1) & availableCompatMask) {
       if (Integer.bitCount(sub) > maxCap) continue;
       int newMask = mask | sub;
       ...
   }
   ```
   `(sub - 1) & availableCompatMask` jumps directly from one valid subset to the next without checking invalid subsets!

---

## 5. Complete Algorithm Dry Run (3 Volunteers × 3 Activities)

> **Note:** This is an **illustrative example** (distinct from the 8 database volunteers `v1`–`v8`) to make the algorithm easy to trace by hand.

### Sample Compatibility Matrix

Suppose all 3 activities are **mandatory** (`mandatoryMask = 111` = `7`), `maxCap = 1`, and all pairs are compatible (`true`):

| Volunteer | Bit 0: Registration | Bit 1: Stage | Bit 2: Photography |
|---|---:|---:|---:|
| **Volunteer A** (`i = 0`) | `9` | `5` | `2` |
| **Volunteer B** (`i = 1`) | `4` | `8` | `6` |
| **Volunteer C** (`i = 2`) | `7` | `3` | `9` |

### Step-by-Step Trace

1. **Initial State (`i = 0`):**  
   `dp[0][000] = 0`, all other `dp[0][mask] = -∞`.

2. **Process Volunteer A (`i = 0` → writes to row `1`):**
   - **Skip:** `dp[1][000] = 0` (`parent = 000`, `chosen = 0`)
   - **Assign Registration (`bit = 001`):** `000 | 001 = 001`, `dp[1][001] = 0 + 9 = 9`
   - **Assign Stage (`bit = 010`):** `000 | 010 = 010`, `dp[1][010] = 0 + 5 = 5`
   - **Assign Photography (`bit = 100`):** `000 | 100 = 100`, `dp[1][100] = 0 + 2 = 2`

3. **Process Volunteer B (`i = 1` → writes to row `2`):**
   - From `dp[1][001] = 9`:
     - Skip → `dp[2][001] = 9`
     - Registration (`001`) → `(001 & 001) != 0` → **REJECTED (already assigned)**
     - Stage (`010`) → `001 | 010 = 011`, `dp[2][011] = 9 + 8 = 17` (`parent = 001`)
     - Photography (`100`) → `001 | 100 = 101`, `dp[2][101] = 9 + 6 = 15` (`parent = 001`)
   - From `dp[1][010] = 5`:
     - Assign Registration (`001`) → `dp[2][011] = max(17, 5 + 4) = 17` (stays `17`!)
     - Assign Photography (`100`) → `dp[2][110] = 5 + 6 = 11`
   - From `dp[1][100] = 2`:
     - Assign Registration (`001`) → `dp[2][101] = max(15, 2 + 4) = 15` (stays `15`!)
     - Assign Stage (`010`) → `dp[2][110] = max(11, 2 + 8) = 11` (stays `11`!)

4. **Process Volunteer C (`i = 2` → writes to row `3`):**
   - Looking at transitions that reach `mask = 111` (all 3 mandatory activities filled):
     - From `dp[2][011] = 17` + Photography (`+9`) → `dp[3][111] = 17 + 9 = 26` (`parent = 011`, `chosen = 100`)
     - From `dp[2][101] = 15` + Stage (`+3`) → `18` (loses to `26`)
     - From `dp[2][110] = 11` + Registration (`+7`) → `18` (loses to `26`)

5. **Final Selection & Reconstruction:**
   - Only `mask = 111` satisfies `(mask & 111) == 111`. Best score = **26**.
   - Walk backward using `parentMask` & `chosenSlotsMask`:
     - Row `3` (`111`): `chosen = 100` → **Volunteer C → Photography (`+9`)**, `parent = 011`
     - Row `2` (`011`): `chosen = 010` → **Volunteer B → Stage (`+8`)**, `parent = 001`
     - Row `1` (`001`): `chosen = 001` → **Volunteer A → Registration (`+9`)**, `parent = 000`
   - **Optimal Total Score = 9 + 8 + 9 = 26!**

### What Happens in Special Edge Cases (Verified in `BitmaskDpSolver.java`)?
- **Volunteer is incompatible (`compatible[i][j] == false`):** Transition is skipped (`REJECTED_INCOMPATIBLE`).
- **Activity is already assigned (`(mask & (1 << j)) != 0`):** Transition is skipped (`REJECTED_OCCUPIED`).
- **Volunteer is skipped:** Score carries straight to `dp[i + 1][mask]` with `chosenSlotsMask = 0`.
- **No valid assignment exists:** No `mask` at row `V` has `(mask & mandatoryMask) == mandatoryMask` with `dp[V][mask] != NEG_INF`. `bestMask == -1`, `feasible = false`, and `statusMsg` explains mandatory slots could not be covered.
- **More activities than volunteers (`S > V`) with `maxCap == 1`:** At most `V` bits can be set in any reachable mask. If `mandatoryCount > V`, `feasible = false`. If optional slots exist, optimal optional slots are filled and the rest appear in `unfilledSlots`.

---

## 6. Time and Space Complexity Analysis

Verified directly from `BitmaskDpSolver.java` (lines 421–423):

Let:
- $V$ = number of volunteers
- $S$ = number of activity slots (capped at `MAX_SUPPORTED_SLOTS = 20`)
- $2^S$ = total number of bitmask subsets

### 1. Default 1-to-1 Capacity (`maxSlotsPerVolunteer == 1`)
- **Time Complexity:** $O(V \cdot S \cdot 2^S)$  
  - Outer loop runs $V$ times (once per volunteer).
  - Middle loop runs $2^S$ times (once per mask).
  - Inner loop runs $S$ times (checking each activity slot `j`).
- **Space Complexity:** $O(V \cdot 2^S)$  
  - Three tables of size $(V + 1) \times 2^S$: `dp` (`long`, 8 bytes), `parentMask` (`int`, 4 bytes), `chosenSlotsMask` (`int`, 4 bytes) = `16` bytes per state (`theoreticalStates * 16L`).

### 2. Multi-Slot Capacity (`maxSlotsPerVolunteer > 1`)
- **Time Complexity:** $O(V \cdot 3^S)$ worst-case (submask enumeration over `2^S` masks visits $\sum_{k=0}^S \binom{S}{k} 2^k = 3^S$ pairs).
- **Space Complexity:** $O(V \cdot 2^S)$.

### Example with Real FestivalFlow Numbers (`V = 8`, `S = 8`)
- $2^8 = 256$ masks.
- Theoretical states = $(8 + 1) \times 256 = 2,304$ states (~`36.8 KB` of RAM).
- Transitions ≈ $8 \times 8 \times 256 = 16,384$ operations — executes in **under 1 millisecond**!
- **Why it gets expensive when `S` grows:** At $S = 20$, $2^{20} = 1,048,576$ masks; at $S = 25$, $2^{25} \approx 33.5$ million masks, which would exceed memory. That is why `BitmaskDpSolver` enforces `MAX_SUPPORTED_SLOTS = 20`.

---

## 7. Complete FestivalFlow Application Explanation

1. **Landing Page (`/` — `LandingPage.jsx`, `CinematicHero.jsx`):** Introduces *FestivalFlow — After Dark Edition*, shows platform highlights, and links to `/login` and `/algorithm-lab`.
2. **Authentication (`/login` — `LoginPage.jsx`, `AuthController.java`, `JwtService.java`):** Supports Sign In, Register, and Presentation Demo Mode (`admin`, `leader`, `atharva`, password `festival2026`). Issues stateless JWT tokens checked by `JwtAuthFilter` and `@PreAuthorize` role annotations.
3. **Admin Dashboard (`/admin/*`):**
   - **Overview (`OverviewPage.jsx`):** Live stats (`Total Volunteers`, `Assigned`, `Available`, `Activity Teams`, `Attendance`) and Recharts charts computed directly from database APIs.
   - **Volunteer Management (`VolunteersPage.jsx`, `VolunteerController.java`):** Add, edit, delete, search, filter, sort, paginate, CSV import/export, and inspect profiles via `VolunteerDetailDrawer.jsx`.
   - **Teams & Activities (`TeamsPage.jsx`, `ActivitiesPage.jsx`):** Manage teams, team leaders, activity slots, mandatory flags, and priorities.
   - **Smart Allocation (`AllocationManagementPage.jsx`) & Results (`ResultsPage.jsx`):** Edit compatibility matrix cells, configure policies, run Bitmask DP, and inspect assignments + Greedy comparison.
   - **Algorithm Lab (`/algorithm-lab` — `AlgorithmLabPage.jsx`):** Isolated Admin-only DSA laboratory with `DpSimulatorPage.jsx`, `CompatibilityMatrixPage.jsx`, `ComplexityPage.jsx`, `TestLabPage.jsx` (18 scenarios), and `DocumentationPage.jsx`.
   - **Operational Modules:** Live Command Center (`CommandCenterPage.jsx`, SSE real-time stream), QR Attendance (`AttendancePage.jsx`, `QrAttendanceService.java` with ZXing tokens), Shifts (`ShiftsPage.jsx`), Tasks (`TasksPage.jsx`), Emergency Replacement (`EmergencyPage.jsx` ranking eligible backups), Venue Map (`VenueMapPage.jsx`), Notifications (`NotificationsPage.jsx`), Certificates (`CertificatesPage.jsx`, `CertificateService.java` with 4 Landscape A4 OpenPDF templates + QR verification at `/verify-certificate/:certificateId`), AI Assistant (`AiAssistantPage.jsx`), and Music Lounge (`/music-lounge` — `MusicLoungePage.jsx` with Web Audio API Hype & Marathi Dhol-Tasha modes).
4. **Team Leader Portal (`/leader/*`):** View assigned team (`myTeamOnly`), mark team attendance, manage tasks, review shift swaps, and handle emergency replacements.
5. **Volunteer Portal (`/volunteer/*`):** View personal profile, assigned activity, shift schedule, personal QR attendance pass, tasks, notifications, and issued certificates (`myCertificatesOnly`).

---

## 8. Codebase Explanation: Folder Tree & Important Files

```text
DSA3 Final Project/
├── docs/                                # Documentation & DSA-III Complete Guide
├── backend/
│   ├── pom.xml                          # Maven dependencies (Spring Boot 3.3.5, Java 21, OpenPDF, ZXing)
│   └── src/main/
│       ├── resources/
│       │   ├── application.properties   # H2 default DB, JWT & port config
│       │   └── db/migration/            # V1__init_schema.sql, V2__certificates_and_demo_volunteers.sql
│       ├── java/com/festivalflow/
│       │   ├── FestivalFlowApplication.java
│       │   ├── algorithm/               # BitmaskDpSolver, GreedyBaselineSolver, BruteForceReferenceSolver
│       │   ├── controller/              # 11 REST Controllers (Auth, Allocation, Volunteer, Certificate, etc.)
│       │   ├── service/                 # AllocationService, FestivalDataService, DataSeederService, etc.
│       │   ├── security/                # SecurityConfig, JwtService, JwtAuthFilter, FestivalUserDetailsService
│       │   ├── entity/ & repository/    # JPA Entities & Spring Data Repositories
│       │   └── dto/ & model/            # Request/Response DTOs & Domain Models
└── frontend/
    ├── package.json                     # React 18, Vite, Framer Motion, Recharts, Lucide
    └── src/
        ├── App.jsx                      # Role-guarded routes & global providers
        ├── services/api.js              # Central HTTP client with JWT Bearer header
        ├── hooks/                       # AuthContext, FestivalContext, AudioContext
        ├── layouts/DashboardLayout.jsx  # Role-based sidebar & navigation shell
        ├── components/                  # Reusable UI, Drawers, Music Player, Certificate Preview
        └── pages/                       # 26 Portal, Operations, Music Lounge & Algorithm Lab pages
```

### Key Files Reference Table

| File Name | Purpose | What It Does | Why It Matters |
|---|---|---|---|
| `backend/.../FestivalFlowApplication.java` | Main Entry Point | Boots Spring Boot & embedded Tomcat on port `8080` | Starts the entire backend |
| `backend/.../algorithm/BitmaskDpSolver.java` | Core DSA Engine | Runs Bitmask/Subset DP, parent tracking & path reconstruction | Heart of the DSA-III project |
| `backend/.../algorithm/GreedyBaselineSolver.java` | Heuristic Baseline | Sorts edges by score descending for comparison | Proves why DP beats Greedy |
| `backend/.../algorithm/BruteForceReferenceSolver.java` | Exact Reference | Backtracking DFS over all assignments | Cross-validates DP in JUnit tests |
| `backend/.../service/AllocationService.java` | Orchestration | Loads matrices, runs DP + Greedy, persists run & assignments | Connects DB to algorithms |
| `backend/.../service/FestivalDataService.java` | Data & Matrix Builder | Builds `int[][] scores` & `boolean[][] compatible`, manages CRUD | Feeds clean matrices to DP |
| `backend/.../service/DataSeederService.java` | Startup Seeder | Seeds roles, users (`admin`, `leader`, `atharva`), 4 teams, 8 volunteers, 8 activities | Provides deterministic initial state |
| `backend/.../controller/AllocationController.java` | Allocation REST API | Exposes `/api/allocation/solve`, `/result`, `/trace`, `/step`, `/analysis/complexity` | Frontend-to-algorithm bridge |
| `backend/.../security/SecurityConfig.java` | Security Config | Configures stateless JWT auth & BCrypt passwords | Enforces role-based access |
| `frontend/src/services/api.js` | API Client | Sends authenticated `fetch` requests to `/api/*` | Single frontend-backend gateway |
| `frontend/src/hooks/FestivalContext.jsx` | Global State | Holds `volunteers`, `activities`, `compatibility`, `latestResult` | Keeps all dashboard pages synced |
| `frontend/src/pages/AllocationManagementPage.jsx` | Allocation UI | Lets Admin edit compatibility scores & click **Generate Optimal Allocation** | Triggers `BitmaskDpSolver` from UI |

---

## 9. How the Complete System Connects

```text
[Admin clicks "Generate Optimal Allocation" in AllocationManagementPage.jsx]
        │
        ▼  api.solveAllocation() -> POST /api/allocation/solve (with JWT)
[AllocationController.solve()]  (@PreAuthorize("hasRole('ADMIN')"))
        │
        ▼
[AllocationService.solveCurrent()]
   ├── 1. Calls FestivalDataService: getVolunteers(), getActivities(),
   │      buildScoreMatrix(), buildCompatibilityMatrix(), getConfig()
   ├── 2. Calls BitmaskDpSolver.solve(...)       ──► Optimal Assignments + DP Table + Trace
   ├── 3. Calls GreedyBaselineSolver.solve(...)  ──► Greedy Comparison Score
   └── 4. Saves AllocationRunEntity & AssignmentEntity rows to H2/PostgreSQL
        │
        ▼  Returns AllocationResultDto (JSON)
[FestivalContext updates latestResult] ──► Overview, Results, Volunteer Portal & Algorithm Lab update!
```

---

## 10. Practical Real-World Example (8 Volunteers × 4 Activities)

**Scenario (Illustrative):** Imagine 8 volunteers and 4 activities (*Registration*, *Stage Audio*, *DSLR Photography*, *Gate Security*).
- **Priya** has DSLR & Editing skills → high compatibility (`10`) for *DSLR Photography*, but `false` (incompatible) for *Stage Audio*.
- **Rahul** has Stage Ops & Audio skills → `10` for *Stage Audio*, `3` for *DSLR Photography*.
- If we used a naive loop, someone might accidentally put Priya on Stage or assign two people to Photography.
- **Bitmask DP** checks every valid combination using 4-bit masks (`0000` to `1111`), blocks incompatible pairs (`compatible[i][j] == false`), prevents double-booking (`(mask & (1 << j)) != 0`), and guarantees the highest total compatibility score across all 4 activities.

---

## 11. DSA-III Viva Preparation (36 Questions & Answers)

1. **What is Dynamic Programming?** Breaking a big problem into overlapping subproblems, storing each subproblem's best result in a table (`dp`), and reusing it instead of recomputing.
2. **What is Bitmasking?** Using the binary bits (`0` and `1`) of an integer to represent a boolean subset (occupied vs. free activity slots).
3. **What is Bitmask DP?** Dynamic Programming where one of the state dimensions is a bitmask representing a subset of items.
4. **What is Subset DP?** DP over subsets of a set; in our project, every `mask` represents a subset of filled activities, and when `maxCap > 1`, we enumerate valid submasks `(sub - 1) & availableCompatMask`.
5. **Why did we use Bitmask DP?** It tracks which activities are already filled in $O(1)$ bitwise operations and merges different volunteer orderings that fill the same subset of activities.
6. **Why is a bitmask useful?** One `int` replaces an array or `Set` of booleans, saving memory and enabling instant `|`, `&`, and `<<` checks.
7. **What is a DP state in FestivalFlow?** `dp[i][mask]` = maximum compatibility score achievable after processing the first `i` volunteers such that the exact subset `mask` of activity slots is filled.
8. **What are the DP transitions?** Two choices for volunteer `i`: **Skip** (`dp[i+1][mask]`) or **Assign** to a free compatible slot `j` (`dp[i+1][mask | (1 << j)]`).
9. **What is the base case?** `dp[0][0] = 0` (0 volunteers processed, 0 slots filled, score 0); all other cells start at `NEG_INF`.
10. **What is a compatibility matrix?** A 2D table `scores[V][S]` storing how well each volunteer fits each activity, paired with `compatible[V][S]` (`true`/`false`).
11. **What does `1 << j` mean?** Left-shifting `1` by `j` bits, creating a mask with only bit `j` turned ON (representing activity `j`).
12. **What does `(mask & (1 << j)) != 0` check?** Whether activity `j` is already assigned in `mask`.
13. **What does `mask | (1 << j)` do?** Marks activity `j` as assigned in `mask` without changing any other bit.
14. **How do we prevent duplicate activity assignments?** Before assigning volunteer `i` to slot `j`, we check `if ((mask & (1 << j)) != 0) continue;`.
15. **How do we enforce mandatory activities?** We precompute `mandatoryMask` and at row `V` only accept final masks where `(mask & mandatoryMask) == mandatoryMask`.
16. **How is the best allocation selected?** We scan `mask = 0 .. (1 << S) - 1` at row `V`, filter by `mandatoryMask`, and pick the highest `dp[V][mask]` (using `TieBreakingPolicy` on ties).
17. **How is the final assignment reconstructed?** Using `parentMask[i][mask]` and `chosenSlotsMask[i][mask]`, we walk backward from `dp[V][bestMask]` to row `0`.
18. **What is the time complexity for 1-to-1 assignment?** $O(V \cdot S \cdot 2^S)$.
19. **What is the space complexity?** $O(V \cdot 2^S)$ to store `dp`, `parentMask`, and `chosenSlotsMask` for reconstruction.
20. **What is the complexity when `maxSlotsPerVolunteer > 1`?** $O(V \cdot 3^S)$ worst-case due to submask enumeration.
21. **Why cap `S` at `MAX_SUPPORTED_SLOTS = 20`?** Because $2^S$ doubles with each slot; at $S = 20$, $2^{20} = 1,048,576$ states, keeping memory and runtime practical.
22. **Why not use Brute Force?** Brute Force checks permutations ($O(S! / (S-V)!)$) and repeats work on identical occupied subsets; we keep `BruteForceReferenceSolver` only to verify DP on small inputs in tests.
23. **Why not use Greedy?** Greedy (`GreedyBaselineSolver`) makes locally optimal choices and fails on competing matrices like `[[10, 9], [9, 1]]` or mandatory constraints.
24. **What happens if no valid allocation exists?** `bestMask` remains `-1`, `feasible` is `false`, and the API returns an impossibility explanation.
25. **Why is `NEG_INF` set to `Long.MIN_VALUE / 4` instead of `Long.MIN_VALUE`?** So adding a negative edge score to `NEG_INF` never causes integer underflow!
26. **What is `toBinary(mask, S)` used for?** Padding binary strings with leading zeros (e.g., `00101`) for the Algorithm Lab DP simulator and trace logs.
27. **What tie-breaking policies are supported?** `PREFER_MORE_SLOTS_FILLED` (using `Integer.bitCount`), `PREFER_HIGHER_PRIORITY_SLOTS`, and `FIRST_FOUND`.
28. **What is the role of Java in this project?** Java 21 + Spring Boot runs the Bitmask DP solver, REST APIs, JWT security, JPA persistence, and PDF/QR generation.
29. **How does the React frontend communicate with Java?** `frontend/src/services/api.js` sends HTTP `fetch` JSON requests with `Authorization: Bearer <token>` to `/api/*`.
30. **What is the database's role?** Stores volunteers, activities, compatibility scores, allocation runs, assignments, attendance, tasks, shifts, and certificates (Flyway + JPA on H2/PostgreSQL).
31. **What are the 3 user roles?** `ROLE_ADMIN`, `ROLE_TEAM_LEADER`, and `ROLE_VOLUNTEER`, enforced by Spring Security `@PreAuthorize`.
32. **Where does the algorithm execute?** Inside `BitmaskDpSolver.solve(...)`, invoked by `AllocationService.solveCurrent()` on the Java backend.
33. **How do we know the DP implementation is mathematically correct?** `BitmaskDpSolverTest` cross-validates `BitmaskDpSolver` against `BruteForceReferenceSolver` across multiple scenarios.
34. **Can negative compatibility scores exist?** Yes! Optional slots with negative scores can be skipped, whereas mandatory slots must still be covered.
35. **What is the Algorithm Lab (`/algorithm-lab`)?** An Admin-only view that exposes the DP table, step-by-step trace simulator, complexity charts, and 18 test scenarios without cluttering the main Organizer dashboard.
36. **How does FestivalFlow solve the original DSA-III problem statement?** It converts real volunteer/activity data into compatibility matrices, solves optimal matching via Bitmask Subset DP, and deploys the result to live festival portals.

---

## 12. Personal Learning Guide: "How I Should Explain My Project to My Professor"

### 1. 30-Second Introduction
> *"FestivalFlow is my DSA-III Case Study #15 project. It is a full-stack Festival Volunteer Allocation and Management System built with Java 21, Spring Boot, and React. While organizers use it to manage volunteers, teams, attendance, and certificates, the core engine solves the volunteer-to-activity assignment problem using Bitmask Dynamic Programming to guarantee the maximum total compatibility score."*

### 2. 1-Minute Explanation
> *"In a college festival, we have `V` volunteers and `S` activity slots like Stage, Registration, and Photography. Each volunteer has a compatibility score and an eligibility flag for each activity, and some activities are mandatory. A simple Greedy approach picks the highest score first and often misses the global optimum. So in our Java backend (`BitmaskDpSolver.java`), we model occupied activities as a binary bitmask and use Bitmask Dynamic Programming to evaluate every valid assignment without repeating identical subproblems, guaranteeing the optimal roster."*

### 3. 3-Minute Technical Explanation
> *"Our backend (`AllocationService`) pulls volunteers, activities, and compatibility matrices from the database via `FestivalDataService` and passes them to `BitmaskDpSolver.solve()`. We use a 2D DP table `dp[i][mask]`, where `i` is the number of volunteers processed and `mask` is an `S`-bit integer representing filled activities. For each volunteer, we either skip them (`dp[i+1][mask]`) or assign them to an unoccupied, compatible slot `j` (`newMask = mask | (1 << j)`). At row `V`, we check `(mask & mandatoryMask) == mandatoryMask` to enforce mandatory slots, pick the maximum score, and reconstruct the exact assignments backward using `parentMask` and `chosenSlotsMask`. We also run `GreedyBaselineSolver` side-by-side to show the score improvement, and validate our solver against `BruteForceReferenceSolver` in JUnit 5 tests."*

### 4. Explaining Bitmask DP Simply
> *"Instead of keeping a list of which activities are taken inside every DP state, we pack that entire list into one integer's binary bits—`1` means taken, `0` means free. Checking if slot `j` is free is `(mask & (1 << j)) == 0`, and marking it taken is `mask | (1 << j)`. That's Bitmask DP."*

### 5. Explaining Subset DP Simply
> *"Every bitmask `mask` represents a subset of activities. When a volunteer can only take 1 slot, we transition by adding 1 bit at a time. When multi-slot capacity is enabled (`maxSlotsPerVolunteer > 1`), our solver enumerates every valid subset `sub` of available compatible slots using `(sub - 1) & availableCompatMask`—that's Subset DP built right inside the same solver."*

### 6. Why These Algorithms Were Selected & What Makes This a True DSA-III Project
> *"Brute force is $O(S! / (S-V)!)$ and too slow; Greedy is fast but suboptimal and can fail mandatory constraints. Bitmask Subset DP gives us exact global optimality in $O(V \cdot S \cdot 2^S)$ time. What makes this a genuine DSA-III project—not just a CRUD website—is that the core assignment engine is a manual Java Bitmask DP implementation with parent-pointer reconstruction, tie-breaking policies, an interactive step-by-step DP simulator, and automated equivalence testing against a Brute Force reference."*

---

## 13. Glossary of Key Terms & Final Revision Notes

- **Bit:** A single binary digit (`0` or `1`).
- **Bitmask:** An integer whose binary bits represent a set of `true/false` flags.
- **State (`dp[i][mask]`):** The best score after `i` volunteers with activity subset `mask` filled.
- **Transition:** Moving from row `i` to `i + 1` (Skip or Assign).
- **Tabulation:** Bottom-up DP filling a table iteratively with loops.
- **Reconstruction:** Walking backward via `parentMask` and `chosenSlotsMask` to recover the actual volunteer-to-activity pairs.
- **Feasible Allocation:** An allocation where all mandatory activity bits in `mandatoryMask` are `1`.
- **`NEG_INF`:** `Long.MIN_VALUE / 4`, marking unreachable DP states safely without underflow.

**Final Revision Checklist Before Viva:**
- Know `dp[i][mask]` definition by heart.
- Be able to write `1 << j`, `(mask & (1 << j)) != 0`, and `mask | (1 << j)` on a whiteboard.
- Remember `O(V · S · 2^S)` time and `O(V · 2^S)` space.
- Be ready to open `BitmaskDpSolver.java` and point to the Skip transition, Assign transition, Mandatory check, and Reconstruction loop!
