# Algorithm Pseudocode — Bitmask DP Volunteer Allocation

```text
ALGORITHM SolveVolunteerAllocation(V, S, C, compatible, mandatoryMask, maxCap)
INPUT:
  V             // Number of volunteers
  S             // Number of activity slots (S <= 20)
  C[0..V-1][0..S-1]        // Compatibility score matrix
  compatible[0..V-1][0..S-1] // Boolean eligibility matrix
  mandatoryMask // Bitmask of slots that MUST be filled
  maxCap        // Max slots per volunteer (default = 1)

OUTPUT:
  (feasible, bestScore, assignments, traceEvents)

BEGIN
  totalMasks <- 1 << S
  NEG_INF <- -infinity

  CREATE dp[0..V][0..totalMasks-1] filled with NEG_INF
  CREATE parentMask[0..V][0..totalMasks-1] filled with -1
  CREATE chosenSlots[0..V][0..totalMasks-1] filled with 0

  dp[0][0] <- 0

  FOR i <- 0 TO V - 1 DO
    FOR mask <- 0 TO totalMasks - 1 DO
      IF dp[i][mask] = NEG_INF THEN CONTINUE

      // Transition A: Skip volunteer i
      IF dp[i][mask] > dp[i+1][mask] THEN
        dp[i+1][mask] <- dp[i][mask]
        parentMask[i+1][mask] <- mask
        chosenSlots[i+1][mask] <- 0
      END IF

      // Transition B: Assign volunteer i (default maxCap = 1)
      IF maxCap = 1 THEN
        FOR j <- 0 TO S - 1 DO
          bit <- 1 << j
          IF (mask & bit) = 0 AND compatible[i][j] = TRUE THEN
            newMask <- mask | bit
            candidate <- dp[i][mask] + C[i][j]
            IF candidate > dp[i+1][newMask] THEN
              dp[i+1][newMask] <- candidate
              parentMask[i+1][newMask] <- mask
              chosenSlots[i+1][newMask] <- bit
            END IF
          END IF
        END FOR
      ELSE
        // Enumerate non-empty subsets sub of free compatible slots with popcount(sub) <= maxCap
        FOR EACH valid sub DO
          newMask <- mask | sub
          candidate <- dp[i][mask] + SumScores(i, sub)
          IF candidate > dp[i+1][newMask] THEN
            dp[i+1][newMask] <- candidate
            parentMask[i+1][newMask] <- mask
            chosenSlots[i+1][newMask] <- sub
          END IF
        END FOR
      END IF
    END FOR
  END FOR

  // Select optimal feasible final mask
  bestMask <- -1
  bestScore <- NEG_INF
  FOR mask <- 0 TO totalMasks - 1 DO
    IF dp[V][mask] != NEG_INF AND (mask & mandatoryMask) = mandatoryMask THEN
      IF bestMask = -1 OR dp[V][mask] > bestScore THEN
        bestScore <- dp[V][mask]
        bestMask <- mask
      END IF
    END IF
  END FOR

  IF bestMask = -1 THEN RETURN (FALSE, NULL, [], trace)

  // Reconstruct optimal mapping
  curr <- bestMask
  assignments <- []
  FOR i <- V DOWNTO 1 DO
    chosen <- chosenSlots[i][curr]
    IF chosen != 0 THEN
      RECORD (Volunteer[i-1], SlotsInMask(chosen), C[i-1][slot])
    END IF
    curr <- parentMask[i][curr]
  END FOR

  RETURN (TRUE, bestScore, REVERSE(assignments), trace)
END
```
