# REST API Documentation — FestivalFlow

Base URL: `http://localhost:8080/api`

## Health & Demo Data
- `GET /api/health` — Returns backend status, Java version, and timestamp.
- `GET /api/festivals` — List all festivals.
- `GET /api/festivals/active` — Get the active festival.
- `POST /api/festivals` — Create a new festival (`@Valid Festival`).
- `POST /api/festivals/demo/reset` — Reset volunteers, activities, compatibility matrix, and config to the 8×8 demo dataset.

## Volunteers
- `GET /api/volunteers` — List all volunteers.
- `POST /api/volunteers` — Add a volunteer (`name` required).
- `PUT /api/volunteers/{id}` — Update an existing volunteer.
- `DELETE /api/volunteers/{id}` — Delete a volunteer and their compatibility entries (`204 No Content`).

## Activities
- `GET /api/activities` — List all activity slots.
- `POST /api/activities` — Add an activity slot (`name` required, `priority >= 1`).
- `PUT /api/activities/{id}` — Update an activity slot.
- `DELETE /api/activities/{id}` — Delete an activity slot (`204 No Content`).

## Compatibility Matrix
- `GET /api/compatibility` — List all `(volunteerId, activityId, score, compatible)` entries.
- `POST /api/compatibility` — Update a cell's `score` and `compatible` flag (validates score within configured `[minScore, maxScore]`).

## Allocation Engine & DP Simulator
- `GET /api/allocation/config` — Get current `AllocationConfig`.
- `POST /api/allocation/configure` — Update `mandatoryPolicy`, `maxSlotsPerVolunteer`, `tieBreakingPolicy`, `includeTrace`, `maxTraceEvents`.
- `POST /api/allocation/solve` — Execute `BitmaskDpSolver` + `GreedyBaselineSolver` and return `AllocationResultDto` (assignments, statistics, optimalPath, dpTableCells, traceEvents).
- `GET /api/allocation/result` — Retrieve the latest `AllocationResultDto`.
- `GET /api/allocation/history` — Retrieve up to 10 recent runs in the current session.
- `GET /api/allocation/trace` — Retrieve `traceEvents` from the latest run.
- `GET /api/allocation/statistics` — Retrieve `AllocationStatisticsDto` from the latest run.
- `POST /api/allocation/step` — Advance/rewind/jump simulator cursor (`{ "action": "next|prev|reset|jump", "index": 0 }`).
- `POST /api/allocation/reset` — Reset simulator cursor to step 0.

## Complexity & Test Lab
- `GET /api/analysis/complexity?v=8&s=8&cap=1` — Compute theoretical state space, transitions, memory, growth curve, and latest measured stats.
- `GET /api/tests/run-all` — Execute all 18 formal test scenarios in Java and return `TestScenarioResultDto[]`.
- `POST /api/tests/run/{id}` — Execute a single test scenario (`T01`–`T18`).
