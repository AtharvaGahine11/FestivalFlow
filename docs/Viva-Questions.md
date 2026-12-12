# Viva Questions & Answers — FestivalFlow (42 Q&As)

## Part A: Data Structures & Algorithms (Bitmask DP)

1. **What is the core problem solved by FestivalFlow?**  
   Assigning festival volunteers to activity slots to maximize total compatibility score while ensuring at most one volunteer per slot and respecting compatibility restrictions.

2. **What is Bitmask Dynamic Programming?**  
   A DP technique where a subset of discrete items (here, filled activity slots) is represented as bits of an integer `mask`, enabling $O(1)$ bitwise membership checks and transitions.

3. **Why is Subset DP suitable for this problem?**  
   Different volunteer assignment sequences that fill the exact same set of slots lead to the same subproblem. Subset DP merges those equivalent histories into one state `DP[i][mask]`, avoiding duplicate factorial exploration.

4. **What does `DP[i][mask]` represent?**  
   The maximum compatibility score achievable after considering the first `i` volunteers (`0..i-1`) such that the exact subset of activity slots encoded by `mask` is occupied.

5. **What is the base case?**  
   `DP[0][0] = 0` (0 volunteers processed, 0 slots filled, score 0). All other `DP[0][mask != 0]` are initialized to `NEG_INF`.

6. **Why use `NEG_INF` (`Long.MIN_VALUE / 4`) instead of `0` or `-1` for unreachable states?**  
   Because compatibility scores can be `0` or negative! Using `-1` or `0` would confuse a valid negative/zero total score with an unreachable state.

7. **How do you check if slot `j` is already assigned in `mask`?**  
   `(mask & (1 << j)) != 0`.

8. **How do you mark slot `j` as assigned?**  
   `newMask = mask | (1 << j)`.

9. **What are the two transitions for volunteer `i` in the default 1-to-1 model?**  
   (A) Skip volunteer `i`: `DP[i+1][mask] = max(DP[i+1][mask], DP[i][mask])`.  
   (B) Assign volunteer `i` to an unoccupied, compatible slot `j`: `DP[i+1][mask | (1<<j)] = max(..., DP[i][mask] + C[i][j])`.

10. **How are mandatory vs. optional slots enforced?**  
    We build `mandatoryMask` with bit `j` set for every mandatory slot. At row `V`, only masks satisfying `(mask & mandatoryMask) == mandatoryMask` are considered feasible.

11. **What happens if no final mask satisfies `mandatoryMask`?**  
    The solver reports `feasible = false` (impossible allocation) with a clear diagnostic message.

12. **How is the actual Volunteer → Activity mapping reconstructed?**  
    During forward DP updates, we store `parentMask[i+1][newMask]` and `chosenSlotsMask[i+1][newMask]`. At the end, we backtrack from `i = V` down to `1` to recover each volunteer's assigned slot(s).

13. **What is the time complexity of the default 1-to-1 model?**  
    $O(V \cdot S \cdot 2^S)$, because there are $(V+1) \cdot 2^S$ states and each state checks 1 skip + up to $S$ slot bits.

14. **What is the space complexity?**  
    $O(V \cdot 2^S)$ to store `dp`, `parentMask`, and `chosenSlotsMask` for full assignment reconstruction.

15. **How can space be reduced if only the optimal score is needed?**  
    Using a 2-row rolling DP array reduces space to $O(2^S)$, though reconstruction would require storing extra path info.

16. **Why does `S` (slots) dominate complexity rather than `V` (volunteers)?**  
    The bitmask is over the $S$ slots, creating $2^S$ subsets, whereas volunteers $V$ are processed linearly in $V$ layers.

17. **What happens when `maxSlotsPerVolunteer > 1`?**  
    Each volunteer can take a subset of available compatible slots up to `maxSlotsPerVolunteer`, which enumerates submasks and has $O(V \cdot 3^S)$ worst-case time complexity.

18. **Why does Greedy fail on some inputs?**  
    Greedy makes locally optimal choices (highest single edge) without lookahead. In `[[10,9],[9,1]]`, Greedy picks `10 + 1 = 11`, whereas DP finds `9 + 9 = 18`.

19. **Is Greedy always worse than Bitmask DP?**  
    No. Greedy can sometimes match DP's score on easy datasets, but it has no optimality guarantee and can also fail mandatory-slot feasibility.

20. **How do you distinguish a low score from an incompatible pair?**  
    A low score (even negative) is still an eligible assignment if `compatible[i][j] == true`. An incompatible pair has `compatible[i][j] == false`, which completely forbids transitions (`x[i][j] = 0`).

21. **What is the practical limit on `S` in Bitmask DP?**  
    Around $S \le 20$ slots ($2^{20} \approx 1.04$ million masks). Beyond that, memory and time grow exponentially.

22. **What alternative algorithms exist for very large $S$ (e.g., $S = 500$)?**  
    For 1-to-1 assignment, the Hungarian Algorithm ($O(N^3)$) or Min-Cost Max-Flow scales polynomially. Bitmask DP is specifically chosen here to satisfy DSA-III Case Study #15 and demonstrate subset state compression.

23. **How did you prove your DP implementation is correct?**  
    By mathematical induction on $i$ AND by automated JUnit 5 cross-validation comparing `BitmaskDpSolver` against an independent `BruteForceReferenceSolver` across 50 random test cases.

24. **What is state compression?**  
    Encoding a multi-element boolean state (which slots are filled) into a single primitive integer's binary bits to save memory and speed up lookups.

## Part B: Full-Stack Architecture & Implementation

25. **Why is the DP algorithm implemented in Java instead of JavaScript?**  
    Java 21 is the required course language and serves as the single source of truth on the backend; React only visualizes real backend outputs.

26. **How does the React frontend communicate with the Java backend?**  
    Via RESTful JSON APIs over HTTP (`/api/*`), proxied seamlessly in development by Vite (`vite.config.js`) to Spring Boot on port 8080.

27. **How does the DP Simulator stay faithful to the real Java execution?**  
    `BitmaskDpSolver` records `DpTraceEventDto` objects during actual loop execution (including `SKIP`, `ASSIGN`, `REJECTED_OCCUPIED`, `REJECTED_INCOMPATIBLE`) and returns them to React.

28. **How do you prevent memory overflow if a trace has too many events?**  
    `AllocationConfig.maxTraceEvents` caps stored trace events (default 2,500) and sets `traceTruncated = true` while still computing the exact solution.

29. **What happens if someone submits 21+ slots to the API?**  
    `BitmaskDpSolver` throws a `ValidationException`, which `GlobalExceptionHandler` converts into a clean HTTP `400 Bad Request` JSON error.

30. **What data structures store data in the backend?**  
    `FestivalDataService` uses thread-safe `CopyOnWriteArrayList` and `ConcurrentHashMap` in memory for zero-setup presentation reliability.

31. **Can persistent SQL/NoSQL storage be added later?**  
    Yes — `FestivalDataService` is cleanly separated from `BitmaskDpSolver` and controllers, so JPA/PostgreSQL can be plugged into the service layer without touching the DP engine.

32. **What is the role of `GreedyBaselineSolver`?**  
    It runs independently alongside `BitmaskDpSolver` on every solve request so the Results page can quantify DP's exact advantage over a heuristic.

33. **What is `BruteForceReferenceSolver` used for?**  
    It performs exhaustive backtracking on small inputs in JUnit 5 and the Test Lab to independently verify `BitmaskDpSolver`'s optimal score and feasibility.

34. **How is CORS handled?**  
    `CorsConfig.java` configures `WebMvcConfigurer` for `/api/**` allowing `http://localhost:5173`, plus Vite proxies `/api` in dev.

35. **How are Bean Validation errors handled?**  
    `@Valid` annotations on DTOs/models trigger `MethodArgumentNotValidException`, caught by `@RestControllerAdvice` (`GlobalExceptionHandler`) to return structured field errors.

36. **What charting library is used and what does it visualize?**  
    Recharts renders volunteer experience distribution, mandatory vs. optional slots, compatibility score buckets, DP vs. Greedy comparison, transition counts, and complexity growth curves.

37. **How does theme switching (Dark/Light) work?**  
    Using `<meta name="color-scheme">` synced with `localStorage` and CSS `light-dark()` tokens in `:root`.

38. **How are confirmation modals implemented?**  
    Using native HTML `<dialog>` elements opened via `showModal()` for built-in focus management, backdrop, and `Esc` dismissal.

39. **How can results be exported?**  
    The Results page generates real client-side CSV and JSON downloads from the backend's `AllocationResultDto`, plus a print-friendly layout.

40. **What is the difference between `theoreticalStates`, `reachableStates`, and `processedStates`?**  
    `theoreticalStates` is $(V+1) \cdot 2^S$; `reachableStates` is the count of DP cells not equal to `NEG_INF`; `processedStates` is the count of reachable states in rows `0..V-1` from which transitions were expanded.

41. **How does tie-breaking work when two assignments have equal compatibility scores?**  
    Configurable via `TieBreakingPolicy`: `PREFER_MORE_SLOTS_FILLED`, `PREFER_HIGHER_PRIORITY_SLOTS`, or `FIRST_FOUND`.

42. **What is the documented modeling assumption in Case Study #15?**  
    The problem specifies at most one volunteer per slot, while FestivalFlow defaults to `maxSlotsPerVolunteer = 1` (1-to-1) and allows configuring multi-slot capacity if needed.
