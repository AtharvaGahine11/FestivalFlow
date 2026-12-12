# System Architecture — FestivalFlow

## 1. Layered Full-Stack Architecture

```text
React 18 Dashboard (Vite, Port 5173)
   ├── Pages: Overview, Volunteers, Activities, Compatibility Matrix,
   │          Allocation Engine, DP Simulator, Results, Complexity, Test Lab, Docs
   └── Services: src/services/api.js (Fetch + Vite Proxy /api -> :8080)
          │
          ▼  REST / JSON over HTTP
Spring Boot 3.3 Backend (Java 21, Port 8080)
   ├── Controller Layer: FestivalController, VolunteerController, ActivityController,
   │                     CompatibilityController, AllocationController
   ├── Service Layer:    FestivalDataService (In-Memory Store + Demo Data),
   │                     AllocationService (Run History + Simulator Session),
   │                     ComplexityAnalysisService, TestLabService
   └── Algorithm Engine: BitmaskDpSolver (Pure Java 21 Subset DP),
                         GreedyBaselineSolver, BruteForceReferenceSolver
```

## 2. Single Source of Truth
All optimization, state counting, trace generation, and complexity metrics are computed exclusively in Java 21 on the backend. The React frontend renders structured DTOs returned by the REST API and never duplicates optimization logic in JavaScript.

## 3. Extensibility for Persistent Storage
`FestivalDataService` encapsulates all in-memory collections (`CopyOnWriteArrayList`, `ConcurrentHashMap`). Replacing it with Spring Data JPA repositories requires zero changes to the `algorithm` or `controller` layers.
