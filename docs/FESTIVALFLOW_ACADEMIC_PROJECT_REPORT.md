# FESTIVALFLOW – FESTIVAL VOLUNTEER ALLOCATION AND MANAGEMENT SYSTEM

**A B.Tech. Computer Science and Engineering Project Report**  
**Course:** Data Structures and Algorithms – III (DSA-III) — Case Study No. 15  

---

## FRONT MATTER

### Title Page

- **Project Title:** FestivalFlow – Festival Volunteer Allocation and Management System
- **Course:** Data Structures and Algorithms – III (DSA-III), Semester V
- **Case Study:** Case Study No. 15 — *Festival Volunteer Allocation*
- **Submitted By:** `[Student Name / Roll Number Placeholder]`
- **Guided By:** `[Faculty Guide Name / Designation Placeholder]`
- **Department:** `[Department of Computer Science and Engineering Placeholder]`
- **Institution:** `[University / Institute Name Placeholder]`
- **Academic Year:** `[Academic Year Placeholder]`

---

### Certificate Page

> **CERTIFICATE**
>
> This is to certify that the project report entitled **"FestivalFlow – Festival Volunteer Allocation and Management System"** submitted by **`[Student Name Placeholder]`** (`[Roll No. Placeholder]`) in partial fulfillment of the requirements for the course **Data Structures and Algorithms – III (DSA-III)** is a bonafide record of project work carried out under my supervision and guidance during the academic year `[Year Placeholder]`.
>
> | | |
> |---|---|
> | **`[Faculty Guide Signature Placeholder]`** | **`[Head of Department Signature Placeholder]`** |
> | `[Faculty Guide Name & Designation]` | `[HoD Name & Designation]` |
> | Date: `[Date Placeholder]` | Place: `[City Placeholder]` |

---

### Declaration

I hereby declare that the project report entitled **"FestivalFlow – Festival Volunteer Allocation and Management System"** is an authentic record of my work carried out for **DSA-III Case Study No. 15**. All source code explanations, architectural diagrams, database schemas, and test results documented in this report are verified directly from the project repository without fabrication.

- **Student Name:** `[Student Name Placeholder]`
- **Roll Number:** `[Roll Number Placeholder]`
- **Date:** `[Date Placeholder]`

---

### Acknowledgement

I express my sincere gratitude to `[Faculty Guide Name Placeholder]` for their continuous guidance, valuable feedback, and encouragement throughout this DSA-III project. I also thank `[Department / Institution Placeholder]` for providing the academic environment and resources to design, implement, and test **FestivalFlow**.

---

### Abstract

Large-scale cultural and technical festivals depend on coordinated deployment of volunteers across heterogeneous operational roles such as registration desks, stage management, photography, crowd control, technical support, hospitality, social media, and logistics. Manual or greedy assignment of volunteers frequently leads to suboptimal skill utilization, scheduling conflicts, double-booked activity slots, or failure to staff mandatory duties.

**FestivalFlow** is a full-stack web application that combines practical event operations with an exact combinatorial optimization engine built in **Java 21** and **Spring Boot 3.3.5**. The core solver (`BitmaskDpSolver`) models occupied activity slots using **bitmask state compression** and solves the **Volunteer-to-Activity Allocation Problem** via **Bitmask Dynamic Programming** and **Subset Dynamic Programming** (`tryMultiSlotSubsetDp` for multi-slot capacity). It enforces eligibility flags (`compatible[i][j]`), mandatory slot coverage (`mandatoryMask`), configurable tie-breaking policies, and parent-pointer backtracking (`parentMask`, `chosenSlotsMask`) to reconstruct the optimal mapping. A parallel `GreedyBaselineSolver` quantifies the score advantage of global DP over local greedy choices, while `BruteForceReferenceSolver` validates mathematical correctness in automated JUnit 5 tests (`14/14` passing). The platform provides a **React 18** frontend with three role-based portals (**Admin**, **Team Leader**, **Volunteer**), **JWT** stateless security, **Flyway**-managed relational persistence (**H2/PostgreSQL**), **ZXing** QR attendance, **OpenPDF** certificate generation, and **Server-Sent Events (SSE)** live updates.

---

### Keywords

`Bitmask Dynamic Programming`, `Subset Dynamic Programming`, `State Compression`, `Submask Enumeration`, `Festival Volunteer Allocation`, `Combinatorial Optimization`, `Java 21`, `Spring Boot`, `React`, `Role-Based Access Control`.

---

### Table of Contents

- **Front Matter:** Title Page, Certificate, Declaration, Acknowledgement, Abstract, Keywords, Lists of Figures, Tables, and Abbreviations
- **Chapter 1:** Introduction
- **Chapter 2:** Problem Analysis and Requirements
- **Chapter 3:** Technology Stack
- **Chapter 4:** System Architecture (with Mermaid Diagrams)
- **Chapter 5:** Database Design
- **Chapter 6:** Algorithm Design and Analysis (Bitmask DP, Subset DP, Dry Run, Complexity)
- **Chapter 7:** Backend Implementation
- **Chapter 8:** Frontend Implementation
- **Chapter 9:** API Design and Integration
- **Chapter 10:** System Workflow
- **Chapter 11:** Testing and Validation
- **Chapter 12:** Results and Discussion
- **Chapter 13:** Limitations and Future Enhancements
- **Chapter 14:** Conclusion
- **References & Appendices**

---

### List of Figures

1. **Figure 4.1:** High-Level System Architecture
2. **Figure 4.2:** Frontend-Backend Communication Diagram
3. **Figure 4.3:** Backend Layered Architecture
4. **Figure 4.4:** Algorithm Execution Architecture
5. **Figure 4.5:** Database Entity-Relationship (ER) Diagram
6. **Figure 4.6:** Sequence Diagram for Generating an Optimal Allocation
7. **Figure 4.7:** Activity Diagram for Volunteer Allocation
8. **Figure 4.8:** Deployment / Runtime Architecture
9. **Figure 6.1:** Allocation Algorithm Flowchart
10. **Figure 6.2:** Bitmask DP State Transition Diagram
11. **Figure 6.3:** Subset Enumeration Diagram (`maxSlotsPerVolunteer > 1`)
12. **Figure 6.4:** Optimal Path Reconstruction Diagram
13. **Figure 8.1:** Frontend Component Architecture

---

### List of Tables

- **Table 2.1:** User Roles and Permissions
- **Table 3.1:** Verified Technology Stack and Versions
- **Table 5.1–5.10:** Database Schema Tables (`users`, `roles`, `festivals`, `teams`, `volunteers`, `activities`, `compatibility_scores`, `allocation_runs`, `assignments`, operational & certificate tables)
- **Table 6.1:** Binary Mask Representation (3-Slot Example)
- **Table 6.2:** Illustrative 3 × 3 Compatibility Matrix
- **Table 6.3:** Illustrative DP Dry-Run Summary
- **Table 7.1:** Backend Package and Class Summary
- **Table 9.1:** Verified REST API Endpoints
- **Table 11.1:** Automated JUnit 5 & MockMvc Test Results

---

### List of Abbreviations

| Abbreviation | Full Form |
|---|---|
| **API** | Application Programming Interface |
| **CRUD** | Create, Read, Update, Delete |
| **DP** | Dynamic Programming |
| **DSA** | Data Structures and Algorithms |
| **DTO** | Data Transfer Object |
| **ER** | Entity-Relationship |
| **H2** | H2 In-Memory SQL Database (PostgreSQL Compatibility Mode) |
| **JPA** | Jakarta Persistence API |
| **JWT** | JSON Web Token |
| **ORM** | Object-Relational Mapping |
| **PDF** | Portable Document Format |
| **QR** | Quick Response (Code) |
| **RBAC** | Role-Based Access Control |
| **REST** | Representational State Transfer |
| **SSE** | Server-Sent Events |

---

## CHAPTER 1: INTRODUCTION

### 1.1 Introduction to the Project
**FestivalFlow** is a full-stack festival operations and volunteer management platform designed to bridge real-world event administration with formal combinatorial optimization. While organizers manage volunteers, teams, activities, shifts, QR-based attendance, tasks, emergency replacements, and participation certificates through a dark-themed web interface, the core assignment engine solves the **Festival Volunteer Allocation** problem using **Bitmask Dynamic Programming** and **Subset Dynamic Programming** in Java 21.

### 1.2 Background of Festival Volunteer Management
University cultural and technical festivals involve multiple concurrent operational stations—such as registration desks, auditorium stage management, DSLR photography, crowd control gates, technical AV support, VIP hospitality, social media coverage, and equipment logistics. Assigning student volunteers to these roles manually is error-prone when skill levels, availability windows, mandatory coverage rules, and compatibility restrictions interact.

### 1.3 Problem Domain
The problem belongs to **weighted bipartite matching / combinatorial assignment with subset constraints** in Data Structures and Algorithms. Each volunteer $i$ has an integer compatibility score $C[i][j]$ and a boolean eligibility flag $\text{compatible}[i][j]$ for each activity slot $j$.

### 1.4 Existing Manual Allocation Challenges
- **Local Greedy Traps:** Assigning the highest-scoring volunteer to the first slot can force remaining volunteers into poorly matched or incompatible slots.
- **Double Booking:** Without structured tracking, a slot may be assigned multiple volunteers or an ineligible volunteer.
- **Missed Mandatory Duties:** Critical activities (e.g., Stage Management, Crowd Control) may remain unstaffed if optional slots consume scarce volunteers.

### 1.5 Motivation Behind the Project
The project demonstrates that an academic DSA-III algorithm (**Bitmask DP + Subset DP + State Compression**) can serve as the practical decision engine inside a production-style web application rather than remaining an isolated console script.

### 1.6 Problem Statement
From `docs/Problem-Analysis.md` (Case Study No. 15):
> *"An event organizer must assign volunteers to activity slots subject to compatibility scores and one-volunteer-per-slot constraints."*

### 1.7 Proposed Solution
FestivalFlow models the festival roster and activity slots as integer compatibility and eligibility matrices, compresses occupied activity subsets into 32-bit integer masks, computes the globally optimal allocation via `BitmaskDpSolver`, compares it against `GreedyBaselineSolver`, persists the resulting assignments to SQL, and surfaces them across Admin, Team Leader, and Volunteer portals.

### 1.8 Project Objectives
1. Formulate volunteer-to-activity allocation as a mathematical optimization model.
2. Implement **Bitmask DP**, **Subset DP**, and **State Compression** manually in Java 21 (`BitmaskDpSolver`).
3. Support compatibility restrictions, mandatory/optional slot policies, negative scores, and tie-breaking rules.
4. Provide a complete web platform for volunteer management, QR attendance, shift scheduling, tasks, emergency replacement, and PDF certificate generation.
5. Validate correctness and complexity using automated JUnit 5 tests and a `BruteForceReferenceSolver`.

### 1.9 Scope of the Project
- **Included (Implemented):** Multi-event management, volunteer CRM, team/activity management, editable compatibility matrix, Bitmask/Subset DP solver, Greedy baseline comparison, Brute-Force test reference, JWT role-based portals (Admin, Team Leader, Volunteer), QR attendance, shifts & swap requests, tasks, emergency replacement ranking, SSE live command center, notifications, and 4-template A4 PDF certificates with QR verification.
- **Removed from UI Navigation (Per Project Scope Updates):** Venue Map and Algorithm Lab routes were unlinked from frontend navigation (`App.jsx`, `DashboardLayout.jsx`) while keeping backend APIs and the DP solver intact.

### 1.10 Expected Outcomes
- Guaranteed optimal assignment mapping maximizing total compatibility score.
- Strict enforcement of `compatible[i][j]` and mandatory slot coverage.
- Accurate state-count, transition-count, and runtime diagnostics (`AllocationStatisticsDto`).

### 1.11 Real-World Applications
College festivals, hackathons, conference volunteer staffing, concert crew scheduling, and examination invigilation duty allocation.

---

## CHAPTER 2: PROBLEM ANALYSIS AND REQUIREMENTS

### 2.1 Detailed Problem Definition
Given $V$ volunteers indexed $i \in \{0, \dots, V-1\}$ and $S$ activity slots indexed $j \in \{0, \dots, S-1\}$ ($S \le 20$):
- $C[i][j] \in \mathbb{Z}$ is the compatibility score (`scores[i][j]`).
- $\text{compatible}[i][j] \in \{\text{true}, \text{false}\}$ indicates whether volunteer $i$ is eligible for slot $j$.
- $x[i][j] \in \{0, 1\}$ is the binary assignment decision.

**Objective:** Maximize $\sum_{i=0}^{V-1} \sum_{j=0}^{S-1} C[i][j] \cdot x[i][j]$.

**Constraints:**
1. **One volunteer per slot:** $\sum_{i=0}^{V-1} x[i][j] \le 1$ (and $= 1$ if slot $j$ is mandatory).
2. **Volunteer capacity:** $\sum_{j=0}^{S-1} x[i][j] \le \text{maxSlotsPerVolunteer}$ (default `1`).
3. **Compatibility:** $\text{compatible}[i][j] = \text{false} \implies x[i][j] = 0$.

### 2.2 Existing System & Limitations
Traditional festival staffing relies on spreadsheets and manual chat coordination, which suffer from human bias, inability to evaluate global score trade-offs, slow re-allocation during last-minute absences, and fragmented attendance/certificate tracking.

### 2.3 Proposed System & Advantages
FestivalFlow centralizes volunteer data in a relational database and executes an exact Java DP engine on demand, guaranteeing global optimality, instant infeasibility detection, audit logging, and automated downstream distribution to Team Leaders and Volunteers.

### 2.4 Functional Requirements
- **FR1:** Role-based authentication (Sign In, Register, JWT validation).
- **FR2:** Multi-event creation and switching (`POST /api/festivals`, `POST /api/festivals/{id}/activate`).
- **FR3:** Volunteer CRUD, search, filtering, sorting, CSV import/export, and invite link generation.
- **FR4:** Activity and compatibility matrix editing (`POST /api/compatibility`).
- **FR5:** Optimal allocation execution (`POST /api/allocation/solve`) and result inspection.
- **FR6:** Shift scheduling, swap requests, QR check-in/check-out, tasks, emergency replacement suggestions, notifications, and PDF certificate issuance/verification.

### 2.5 Non-Functional Requirements
- **Security:** Stateless JWT auth, BCrypt password hashing, server-side `@PreAuthorize` checks.
- **Reliability:** Transactional database writes (`@Transactional`), foreign-key integrity (`ON DELETE CASCADE`).
- **Responsiveness:** Mobile, tablet icon-rail, and desktop layouts; reduced-motion accessibility support.
- **Performance:** Sub-millisecond DP execution for typical festival sizes ($V = 8, S = 8$).

### 2.6 User Roles and Permissions

| Role | Spring Security Authority | Portal Base Route | Core Capabilities |
|---|---|---|---|
| **Admin** | `ROLE_ADMIN` | `/admin` | Full event, volunteer, team, activity, compatibility, DP allocation, emergency, certificate & settings control |
| **Team Leader** | `ROLE_TEAM_LEADER` | `/leader` | Team roster, attendance verification, task assignment, shift swap review, replacement requests |
| **Volunteer** | `ROLE_VOLUNTEER` | `/volunteer` | Personal profile, assigned activity, shift schedule, QR attendance pass, tasks, notifications, My Certificates |

### 2.7 System Constraints & Assumptions
- **Slot Bound:** `BitmaskDpSolver.MAX_SUPPORTED_SLOTS = 20` ($2^{20} = 1,048,576$ masks).
- **Default Modeling Assumption:** `maxSlotsPerVolunteer = 1` unless configured higher in `AllocationConfig`.
- **Default Database:** H2 in-memory database in PostgreSQL mode (`jdbc:h2:mem:festivalflow`), switchable to PostgreSQL via the `postgres` Spring profile.

---

## CHAPTER 3: TECHNOLOGY STACK

Verified directly from `backend/pom.xml` and `frontend/package.json`:

| Category | Technology | Version | Role & Selection Rationale |
|---|---|---|---|
| **Backend Language** | Java | 21 | Strong typing, records, switch expressions, fast bitwise integer performance |
| **Backend Framework** | Spring Boot | 3.3.5 | Rapid REST APIs (`spring-boot-starter-web`), validation, JPA, and security |
| **Security** | Spring Security + JJWT | 0.12.6 | Stateless JWT tokens (`JwtAuthFilter`) and BCrypt password encoding |
| **Persistence** | Spring Data JPA + Flyway | Spring Boot 3.3.5 | Normalized SQL schema (`V1`, `V2` migrations) and entity repositories |
| **Database** | H2 (default) / PostgreSQL | Runtime | Zero-config local startup with PostgreSQL compatibility mode |
| **PDF & QR** | OpenPDF + Google ZXing | 2.0.3 / 3.5.3 | Landscape A4 PDF certificates and PNG/Base64 QR attendance/verification codes |
| **Real-Time** | Spring `SseEmitter` | Built-in | Server-Sent Events (`/api/live/stream`) for Live Command Center |
| **Frontend Library** | React | 18.3.1 | Component-based SPA across 3 role portals |
| **Build Tool** | Vite | 5.4.11 | Fast HMR dev server (`5173`) and production bundler |
| **Routing** | React Router DOM | 6.28.0 | Role-guarded nested routes (`RequireRole`) |
| **Motion & Charts** | Framer Motion + Recharts | 15.0.1 / 2.13.3 | Night Operations Console animations and bar/donut charts |
| **Icons** | Lucide React | 0.460.0 | Consistent vector iconography |
| **Testing** | JUnit 5 + Spring MockMvc | Spring Boot Test | Unit and integration verification (`14/14` tests) |

---

## CHAPTER 4: SYSTEM ARCHITECTURE

### 4.1 High-Level System Architecture

```mermaid
flowchart LR
    U["Users: Admin / Team Leader / Volunteer"] --> FE["React 18 + Vite SPA (Port 5173)"]
    FE -->|"REST JSON + JWT Bearer"| API["Spring Boot REST Controllers (Port 8080)"]
    FE <-->|"SSE Stream (/api/live/stream)"| SSE["LiveEventService"]
    API --> SEC["JwtAuthFilter & Spring Security"]
    API --> SRV["Service Layer (AllocationService, FestivalDataService, OperationsService, CertificateService)"]
    SRV --> ALG["Java Algorithm Engine (BitmaskDpSolver, GreedyBaselineSolver)"]
    SRV --> REPO["Spring Data JPA Repositories (23 Interfaces)"]
    REPO --> DB[("H2 / PostgreSQL Database")]
```
*Figure 4.1: High-Level System Architecture connecting React UI, Spring Boot REST/SSE APIs, Java DP Engine, and SQL Database.*

### 4.2 Frontend-Backend Communication Diagram

```mermaid
sequenceDiagram
    participant UI as React Component (api.js)
    participant Filter as JwtAuthFilter
    participant Ctrl as Spring Controller
    participant Svc as Service + JPA
    UI->>Filter: HTTP Request + Authorization: Bearer JWT
    Filter->>Filter: Validate JWT & populate SecurityContext
    Filter->>Ctrl: Forward authenticated request
    Ctrl->>Svc: Execute business logic / DP solver
    Svc-->>Ctrl: Domain DTO / Entity
    Ctrl-->>UI: JSON Response (200 / 201 / 4xx)
```
*Figure 4.2: Authenticated REST communication lifecycle between `api.js` and Spring Boot controllers.*

### 4.3 Backend Layered Architecture

```mermaid
flowchart TD
    C["Controller Layer (11 @RestController classes)"] --> S["Service Layer (AllocationService, FestivalDataService, CertificateService, OperationsService, QrAttendanceService, AiAssistantService)"]
    S --> A["Algorithm Layer (BitmaskDpSolver, SolverDiagnostics, GreedyBaselineSolver, BruteForceReferenceSolver)"]
    S --> R["Repository Layer (23 JpaRepository interfaces)"]
    R --> E["Entity Layer (JPA @Entity classes mapped to Flyway tables)"]
```
*Figure 4.3: Strict separation of HTTP controllers, transactional services, isolated DP algorithms, and JPA repositories.*

### 4.4 Algorithm Execution Architecture

```mermaid
flowchart LR
    FDS["FestivalDataService"] -->|"scores[V][S], compatible[V][S]"| AS["AllocationService.solveCurrent()"]
    AS --> DP["BitmaskDpSolver.solve()"]
    AS --> GR["GreedyBaselineSolver.solve()"]
    DP --> DIAG["SolverDiagnostics (Trace & Stats)"]
    DP -->|"Optimal Assignments"| AS
    GR -->|"Greedy Comparison"| AS
    AS --> DB[("allocation_runs & assignments")]
```
*Figure 4.4: Data preparation, parallel DP and Greedy execution, and SQL persistence inside `AllocationService`.*

### 4.5 Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    FESTIVALS ||--o{ TEAMS : contains
    FESTIVALS ||--o{ VOLUNTEERS : hosts
    FESTIVALS ||--o{ ACTIVITIES : defines
    FESTIVALS ||--o{ ALLOCATION_RUNS : records
    TEAMS ||--o{ TEAM_MEMBERSHIPS : groups
    VOLUNTEERS ||--o{ TEAM_MEMBERSHIPS : joins
    VOLUNTEERS ||--o{ COMPATIBILITY_SCORES : rated_for
    ACTIVITIES ||--o{ COMPATIBILITY_SCORES : rated_by
    ALLOCATION_RUNS ||--o{ ASSIGNMENTS : produces
    VOLUNTEERS ||--o{ ASSIGNMENTS : receives
    ACTIVITIES ||--o{ ASSIGNMENTS : filled_by
    VOLUNTEERS ||--o{ QR_CREDENTIALS : owns
    VOLUNTEERS ||--o{ ATTENDANCE_RECORDS : logs
    VOLUNTEERS ||--o{ CERTIFICATES : earns
```
*Figure 4.5: Core Entity-Relationship model derived from `V1__init_schema.sql` and `V2__certificates_and_demo_volunteers.sql`.*

### 4.6 Sequence Diagram for Generating an Optimal Allocation

```mermaid
sequenceDiagram
    actor Admin
    participant UI as OverviewPage / AllocationManagementPage
    participant Ctrl as AllocationController
    participant Svc as AllocationService
    participant Data as FestivalDataService
    participant DP as BitmaskDpSolver
    participant Greedy as GreedyBaselineSolver
    participant DB as H2 / PostgreSQL
    Admin->>UI: Click "Generate Optimal Allocation"
    UI->>Ctrl: POST /api/allocation/solve
    Ctrl->>Svc: solveCurrent()
    Svc->>Data: getVolunteers(), getActivities(), buildScoreMatrix(), buildCompatibilityMatrix()
    Svc->>DP: solve(runId, festivalName, volunteers, activities, scores, compat, config)
    DP-->>Svc: AllocationResultDto (optimal score, assignments, stats)
    Svc->>Greedy: solve(..., dpOptimalScore, dpFeasible)
    Greedy-->>Svc: GreedyComparisonDto
    Svc->>DB: Save AllocationRunEntity & AssignmentEntity rows
    Svc-->>Ctrl: Complete AllocationResultDto
    Ctrl-->>UI: 200 OK JSON
    UI-->>Admin: Navigate to /admin/results & show optimal roster
```
*Figure 4.6: End-to-end sequence triggered when Admin clicks Generate Optimal Allocation.*

### 4.7 Activity Diagram for Volunteer Allocation

```mermaid
flowchart TD
    Start(["Start Allocation"]) --> CheckSlots{"S <= 20?"}
    CheckSlots -- No --> Err(["Throw ValidationException"])
    CheckSlots -- Yes --> Init["Initialize dp[0][0]=0, others NEG_INF"]
    Init --> LoopV["For each volunteer i = 0..V-1"]
    LoopV --> LoopM["For each reachable mask = 0..2^S-1"]
    LoopM --> Skip["Transition A: Skip volunteer i -> dp[i+1][mask]"]
    Skip --> Cap{"maxCap == 1?"}
    Cap -- Yes --> Single["Transition B1: Bitmask DP (1<<j, mask|bit)"]
    Cap -- No --> Multi["Transition B2: Subset DP (submask enumeration)"]
    Single --> NextM["Next mask / volunteer"]
    Multi --> NextM
    NextM --> Best["Scan row V where (mask & mandatoryMask) == mandatoryMask"]
    Best --> Feasible{"bestMask != -1?"}
    Feasible -- Yes --> Backtrack["Reconstruct via parentMask & chosenSlotsMask"]
    Feasible -- No --> Infeasible["Return feasible = false"]
    Backtrack --> Done(["Return AllocationResultDto"])
    Infeasible --> Done
```
*Figure 4.7: Control flow inside `BitmaskDpSolver.solve()`.*

### 4.8 Deployment / Runtime Architecture

```mermaid
flowchart LR
    Browser["Browser (localhost:5173)"] --> Vite["Vite Dev Server / Static Bundle"]
    Vite -->|"/api/* HTTP & SSE"| Tomcat["Embedded Tomcat (Spring Boot, Port 8080)"]
    Tomcat --> H2[("Default: H2 In-Memory PostgreSQL Mode")]
    Tomcat -.->|"Optional --spring.profiles.active=postgres"| PG[("External PostgreSQL")]
```
*Figure 4.8: Runtime architecture verified from `application.properties` and `vite.config.js`.*

---

## CHAPTER 5: DATABASE DESIGN

The schema is managed deterministically using **Flyway** (`V1__init_schema.sql` and `V2__certificates_and_demo_volunteers.sql`) with `spring.jpa.hibernate.ddl-auto=validate`.

### 5.1 Core Tables

#### `users` & `roles`
| Attribute | Data Type | Description | Constraint |
|---|---|---|---|
| `id` | `VARCHAR(64)` | User UUID/key | `PRIMARY KEY` |
| `username` | `VARCHAR(80)` | Login username | `NOT NULL, UNIQUE` |
| `email` | `VARCHAR(160)` | User email | `NOT NULL, UNIQUE` |
| `password_hash` | `VARCHAR(255)` | BCrypt hash | `NOT NULL` |
| `full_name` | `VARCHAR(160)` | Display name | `NOT NULL` |
| `role_id` | `BIGINT` | FK to `roles(id)` | `NOT NULL` |
| `enabled` | `BOOLEAN` | Account active flag | `NOT NULL DEFAULT TRUE` |

#### `festivals`
| Attribute | Data Type | Description | Constraint |
|---|---|---|---|
| `id` | `VARCHAR(64)` | Festival ID | `PRIMARY KEY` |
| `name` | `VARCHAR(200)` | Event name | `NOT NULL` |
| `theme`, `event_date`, `location` | `VARCHAR` | Event metadata | Nullable |
| `active` | `BOOLEAN` | Currently active workspace | `NOT NULL DEFAULT TRUE` |
| `is_demo` | `BOOLEAN` | Demo indicator | `NOT NULL DEFAULT FALSE` |

#### `volunteers` (includes V2 columns)
| Attribute | Data Type | Description | Constraint |
|---|---|---|---|
| `id` | `VARCHAR(64)` | Volunteer ID | `PRIMARY KEY` |
| `user_id` | `VARCHAR(64)` | Linked login user | `REFERENCES users(id) ON DELETE SET NULL` |
| `festival_id` | `VARCHAR(64)` | Owning festival | `NOT NULL REFERENCES festivals(id) ON DELETE CASCADE` |
| `full_name` | `VARCHAR(160)` | Volunteer name | `NOT NULL` |
| `email`, `phone`, `department` | `VARCHAR` | Contact & department | Nullable |
| `skills`, `preferred_activities` | `VARCHAR(1000)` | Comma-separated tags | Nullable |
| `experience_level`, `availability` | `VARCHAR` | Tier & shift availability | Nullable |
| `attendance_status` | `VARCHAR(40)` | `Present`, `Pending`, `Absent` | `NOT NULL DEFAULT 'Pending'` |
| `role_title`, `team_name` | `VARCHAR(120)` | V2 CRM role & team | Added in V2 |
| `is_demo` | `BOOLEAN` | Demo marker | `NOT NULL DEFAULT FALSE` |

#### `activities` & `compatibility_scores`
- `activities`: `id (PK)`, `festival_id (FK CASCADE)`, `team_id (FK SET NULL)`, `name (NOT NULL)`, `location`, `start_time`, `end_time`, `required_capacity (INT DEFAULT 1)`, `required_skills`, `mandatory (BOOLEAN DEFAULT TRUE)`, `priority (INT DEFAULT 5)`.
- `compatibility_scores`: `id (IDENTITY PK)`, `festival_id (FK CASCADE)`, `volunteer_id (FK CASCADE)`, `activity_id (FK CASCADE)`, `score (INT DEFAULT 5)`, `compatible (BOOLEAN DEFAULT TRUE)`, `UNIQUE (festival_id, volunteer_id, activity_id)`.

#### `allocation_runs` & `assignments`
- `allocation_runs`: `id (PK)`, `festival_id (FK CASCADE)`, `run_code`, `feasible`, `total_score`, `greedy_score`, `theoretical_states`, `reachable_states`, `processed_states`, `execution_time_ns`.
- `assignments`: `id (PK)`, `allocation_run_id (FK CASCADE)`, `volunteer_id (FK CASCADE)`, `activity_id (FK CASCADE)`, `score`, `status`.

#### Operational & Certificate Tables
`teams`, `team_memberships`, `activity_slots`, `shifts`, `shift_requests`, `qr_credentials`, `attendance_records`, `tasks`, `task_assignments`, `emergency_requests`, `venue_locations`, `notifications`, `certificates` (extended in V2 with `template_id`, `certificate_type`, `verification_status`, `qr_verification_url`, `revoked_at`, etc.), `certificate_templates`, `certificate_audits`, and `audit_logs`. Indexes exist on `volunteers(festival_id)`, `activities(festival_id)`, `compatibility_scores(festival_id)`, `attendance_records(volunteer_id)`, `tasks(festival_id)`, `notifications(target_role, is_read)`, and `audit_logs(created_at)`.

---

## CHAPTER 6: ALGORITHM DESIGN AND ANALYSIS

### 6.1 Introduction to the Allocation Problem
Let $V$ be the set of volunteers (`volunteers.size()`) and $S$ be the set of activity slots (`activities.size()`). The service layer constructs two $V \times S$ matrices:
- `scores[i][j]`: integer compatibility score (positive, zero, or negative).
- `compatible[i][j]`: boolean eligibility flag.

The goal is to maximize $\sum x[i][j] \cdot \text{scores}[i][j]$ subject to one volunteer per slot, at most `maxSlotsPerVolunteer` slots per volunteer (default `1`), `compatible[i][j] == true`, and full coverage of all mandatory slots.

### 6.2 Bitmasking & State Compression
A **bit** is a binary digit (`0` = slot free, `1` = slot occupied). Instead of storing a boolean array or `Set` inside every DP state, **state compression** packs all $S$ slot flags into a single 32-bit Java `int mask`:

| Slot Subset (`Registration`=bit 0, `Stage`=bit 1, `Photography`=bit 2) | Binary `mask` | Decimal |
|---|---|---|
| Empty `{}` | `000` | `0` |
| `{Registration}` | `001` | `1` |
| `{Stage}` | `010` | `2` |
| `{Registration, Stage}` | `011` | `3` |
| `{Photography}` | `100` | `4` |
| `{Registration, Stage, Photography}` | `111` | `7` |

*Table 6.1: Binary mask representation for a 3-activity example.*

**Core Java Bitwise Expressions in `BitmaskDpSolver.java`:**
- `int bit = 1 << j;` — Left-shifts `1` by `j` positions to isolate bit `j` (e.g., `1 << 2` produces `100`).
- `(mask & bit) != 0` — Bitwise AND checks whether bit `j` is already `1` in `mask` (preventing double-booking).
- `int newMask = mask | bit;` — Bitwise OR sets bit `j` to `1`, marking slot `j` as occupied.

### 6.3 Dynamic Programming Formulation
Our implementation uses **bottom-up tabulation** over a 2D state table:
$$\text{dp}[i][\text{mask}] = \text{maximum compatibility score after processing the first } i \text{ volunteers with slot subset } \text{mask} \text{ occupied.}$$

- **Base Case:** `dp[0][0] = 0L;`
- **Unreachable State:** `NEG_INF = Long.MIN_VALUE / 4;` (divided by 4 to prevent integer underflow when adding negative compatibility scores).
- **Optimal Substructure & Overlapping Subproblems:** Different volunteer-to-slot assignment orders that occupy the exact same subset `mask` after $i$ volunteers converge to the same `dp[i][mask]` cell, retaining only the best score.

### 6.4 Bitmask Dynamic Programming Implementation (`BitmaskDpSolver.java`)

```mermaid
flowchart LR
    S0["dp[i][mask]"] -->|"trySkipVolunteer: chosen=0"| S1["dp[i+1][mask]"]
    S0 -->|"trySingleSlotBitmaskDp: (mask & (1<<j))==0 && compatible[i][j]"| S2["dp[i+1][mask | (1<<j)]"]
    S0 -->|"tryMultiSlotSubsetDp (maxCap > 1): sub = (sub-1) & avail"| S3["dp[i+1][mask | sub]"]
```
*Figure 6.2: Bitmask DP and Subset DP state transitions in `BitmaskDpSolver`.*

#### Key Verified Methods in `BitmaskDpSolver.java`
1. **`solve(String runId, String festivalName, List<Volunteer> volunteers, List<ActivitySlot> activities, int[][] scores, boolean[][] compatible, AllocationConfig config)`**  
   Validates `S <= MAX_SUPPORTED_SLOTS` (`20`), initializes `totalMasks = 1 << S`, `mandatoryMask`, `dp`, `parentMask`, and `chosenSlotsMask`, iterates over `i = 0..V-1` and reachable `mask = 0..totalMasks-1`, calls `findBestFinalMask(...)` and `reconstructAssignments(...)`, and returns `AllocationResultDto`.
2. **`trySkipVolunteer(...)`**  
   Carries `currentScore` to `dp[i + 1][mask]` with `chosenSlotsMask[i + 1][mask] = 0` when `isBetterTransition(...)` returns `true`.
3. **`trySingleSlotBitmaskDp(...)`**  
   Used when `maxCap == 1`. For each slot `j`: computes `bit = 1 << j`, rejects if `(mask & bit) != 0` (`REJECTED_OCCUPIED`) or `!compatible[i][j]` (`REJECTED_INCOMPATIBLE`), forms `newMask = mask | bit`, and updates `dp[i + 1][newMask]`, `parentMask[i + 1][newMask]`, and `chosenSlotsMask[i + 1][newMask]`.
4. **`computeMandatoryMask(List<ActivitySlot> activities, AllocationConfig.MandatoryPolicy policy)`**  
   Sets bit `j` in `mandatoryMask` if `isSlotMandatory(activities.get(j), policy)` is `true` (`ALL_MANDATORY`, `ALL_OPTIONAL`, or `RESPECT_ACTIVITY_FLAGS`).
5. **`findBestFinalMask(...)`**  
   Scans row `V` for reachable masks satisfying `(mask & mandatoryMask) == mandatoryMask` and selects the maximum score using `isBetterFinalMask(...)`.

### 6.5 Subset Dynamic Programming (`tryMultiSlotSubsetDp`)
Bitmask DP and Subset DP are **integrated in the same `BitmaskDpSolver` class**—not implemented as separate solver files. Every `mask` represents a subset of filled slots, and when `maxSlotsPerVolunteer > 1`, `tryMultiSlotSubsetDp(...)` explicitly enumerates valid subsets of available compatible slots:

```java
int availableCompatMask = 0;
for (int j = 0; j < S; j++) {
    if ((mask & (1 << j)) == 0 && compatible[i][j]) {
        availableCompatMask |= (1 << j);
    }
}
for (int sub = availableCompatMask; sub > 0; sub = (sub - 1) & availableCompatMask) {
    if (Integer.bitCount(sub) > maxCap) continue;
    int newMask = mask | sub;
    ...
}
```
- `(sub - 1) & availableCompatMask` iterates strictly over non-empty submasks of `availableCompatMask` in decreasing order.
- `Integer.bitCount(sub)` enforces `maxCap` slots per volunteer.
- `newMask = mask | sub` merges the chosen subset into the occupied state.

```mermaid
flowchart TD
    A["Build availableCompatMask: free AND compatible slots for volunteer i"] --> B["sub = availableCompatMask"]
    B --> C{"sub > 0?"}
    C -- No --> E["Done for state (i, mask)"]
    C -- Yes --> D{"bitCount(sub) <= maxCap?"}
    D -- Yes --> F["Evaluate newMask = mask | sub & update dp[i+1][newMask]"]
    D -- No --> G["sub = (sub - 1) & availableCompatMask"]
    F --> G
    G --> C
```
*Figure 6.3: Subset enumeration flow inside `tryMultiSlotSubsetDp()`.*

### 6.6 Optimal Path Reconstruction (`reconstructAssignments`)
Knowing `bestScore` alone does not tell us *which* volunteer took *which* slot. Starting at `currMask = bestMask` at row `V`, `reconstructAssignments(...)` walks backward to `i = 1`:
- `pathMasks[i] = currMask;`
- `pathChosen[i] = chosenSlotsMask[i][currMask];`
- `currMask = parentMask[i][currMask];`

It then iterates forward `i = 1..V` to build `AssignmentMappingDto` records and `OptimalPathStepDto` steps.

```mermaid
flowchart RL
    R3["Row V: bestMask"] -->|"parentMask[V][bestMask]"| R2["Row V-1: prevMask"]
    R2 -->|"parentMask[V-1][prevMask]"| R1["Row 1"]
    R1 -->|"parentMask[1][...]"| R0["Row 0: mask = 000"]
```
*Figure 6.4: Backtracking via `parentMask` and `chosenSlotsMask` in `reconstructAssignments()`.*

### 6.7 Mandatory Constraints & Tie-Breaking Policies
- **Mandatory Validation:** `(mask & mandatoryMask) == mandatoryMask` at row `V`. If no reachable mask satisfies this check, `bestMask == -1` and `feasible = false`.
- **Verified Tie-Breaking Policies (`breakTie`):**
  1. `PREFER_MORE_SLOTS_FILLED`: `Integer.bitCount(candidateMask) > Integer.bitCount(existingMask)`
  2. `PREFER_HIGHER_PRIORITY_SLOTS`: `prioritySum(candidateMask) > prioritySum(existingMask)`
  3. `FIRST_FOUND`: keeps the first encountered optimal mask (`false`).

### 6.8 Greedy Baseline Comparison (`GreedyBaselineSolver`)
`GreedyBaselineSolver` sorts all compatible edges by `score` descending (then `mandatory`, then `priority`) and greedily assigns unused slots/volunteers. On `scores = {{10, 9}, {9, 1}}`, Greedy picks `(0,0) = 10` and is forced into `(1,1) = 1` (total `11`), whereas `BitmaskDpSolver` finds `(0,1) + (1,0) = 18` (`dpAdvantage = 7`, verified in `BitmaskDpSolverTest.testDpBeatsGreedyOnCompetingScores`).

### 6.9 Illustrative Algorithm Dry Run (3 Volunteers × 3 Activities)
*(Illustrative dry run; not actual database records.)*

| Volunteer | Bit 0: Registration | Bit 1: Stage | Bit 2: Photography |
|---|---:|---:|---:|
| **A** (`i=0`) | `9` | `5` | `2` |
| **B** (`i=1`) | `4` | `8` | `6` |
| **C** (`i=2`) | `7` | `3` | `9` |

*Table 6.2: Illustrative 3 × 3 compatibility score matrix (all mandatory, all compatible, `maxCap = 1`).*

| Step | Row `i` | Mask (`bin`) | Best Score | Parent Mask | Chosen (`bin`) | Decision |
|---|---|---|---:|---|---|---|
| Base | `0` | `000` | `0` | `-` | `000` | Initial State |
| Vol A | `1` | `001` | `9` | `000` | `001` | A → Registration (`+9`) |
| Vol B | `2` | `011` | `17` | `001` | `010` | B → Stage (`+8`, beats `5+4=9`) |
| Vol C | `3` | `111` | **`26`** | `011` | `100` | C → Photography (`+9`, beats `18`) |

*Table 6.3: Winning DP path for the illustrative 3 × 3 dry run (`Total = 26`).*

### 6.10 Complexity Analysis & Limitations
- **Default 1-to-1 (`maxCap == 1`):**
  - **Time:** $O(V \cdot S \cdot 2^S)$ ($V$ volunteers $\times$ $2^S$ masks $\times$ $S$ inner slot checks).
  - **Space:** $O(V \cdot 2^S)$ (`dp`, `parentMask`, `chosenSlotsMask` = `16` bytes per state).
- **Multi-Slot (`maxCap > 1`):**
  - **Time:** $O(V \cdot 3^S)$ worst-case (submask enumeration over $2^S$ masks).
  - **Space:** $O(V \cdot 2^S)$.
- **Limitation:** Exponential in $S$; `MAX_SUPPORTED_SLOTS = 20` guards against memory exhaustion.

---

## CHAPTER 7: BACKEND IMPLEMENTATION

The backend (`com.festivalflow`) follows a clean layered structure:
- **Entry Point:** `FestivalFlowApplication.java`.
- **Algorithm Package (`com.festivalflow.algorithm`):** `BitmaskDpSolver`, `SolverDiagnostics`, `GreedyBaselineSolver`, `BruteForceReferenceSolver`.
- **Controllers (11):** `AuthController`, `FestivalController`, `VolunteerController`, `ActivityController`, `CompatibilityController`, `AllocationController`, `OperationsController`, `AttendanceController`, `CertificateController`, `CommandCenterController`, `AiAssistantController`.
- **Services (12):** `AllocationService`, `FestivalDataService`, `DataSeederService`, `DemoVolunteerSeederService`, `OperationsService`, `QrAttendanceService`, `CertificateService`, `LiveEventService`, `AuditService`, `ComplexityAnalysisService`, `TestLabService`, `AiAssistantService`.
- **Security (`com.festivalflow.security`):** `SecurityConfig`, `JwtService`, `JwtAuthFilter`, `FestivalUserDetailsService`, `AuthenticatedUser`.
- **Persistence:** 23 Spring Data JPA repositories and corresponding `@Entity` classes.

---

## CHAPTER 8: FRONTEND IMPLEMENTATION

```mermaid
flowchart TD
    App["App.jsx (ErrorBoundary > ToastProvider > AuthProvider > FestivalProvider > BrowserRouter)"]
    App --> Pub["Public Routes: /, /login, /verify-certificate/:certificateId"]
    App --> Layout["DashboardLayout.jsx (Night Ops Console Shell + Cmd+K CommandPalette)"]
    Layout --> Admin["Admin Portal (/admin/*): Overview, CommandCenter, Volunteers, Teams, Activities, Shifts, Attendance, Tasks, Allocation, Results, Emergency, Notifications, Certificates, AI Assistant, Settings"]
    Layout --> Leader["Team Leader Portal (/leader/*): Console, My Team, Attendance, Tasks, Shifts, Replacements, Activities, Notifications"]
    Layout --> Vol["Volunteer Portal (/volunteer/*): Dashboard, Profile, Assignment, Schedule, QR Pass, Tasks, Notifications, My Certificates"]
```
*Figure 8.1: Frontend React component and portal routing architecture.*

- **API Gateway:** `frontend/src/services/api.js` injects `Authorization: Bearer <token>` and handles JSON/blob responses.
- **Global State:** `AuthContext.jsx` (session & JWT) and `FestivalContext.jsx` (active event, festivals list, volunteers, activities, compatibility, allocation result).
- **Night Operations Console UI (`frontend/src/components/ui/`):** `GlassCard`, `KpiCard`, `LivePulse`, `StatusPill`, `AnimatedNumber`, `RingGauge`, `Sparkline`, `CommandPalette`.
- **Screenshots:** `[Project Screenshot Placeholder — Live screenshots captured separately during local presentation]` (earlier verified admin overview screenshot showed `58` volunteers prior to removal of the 50-demo-volunteer dataset).

---

## CHAPTER 9: API DESIGN AND INTEGRATION

| HTTP Method | Endpoint | Controller | Purpose | Auth |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | `AuthController` | Authenticate & issue JWT | Public |
| `POST` | `/api/auth/register` | `AuthController` | Register volunteer (links invited email if present) | Public |
| `GET` | `/api/festivals` / `/active` | `FestivalController` | List festivals / get active festival | Authenticated |
| `POST` | `/api/festivals` | `FestivalController` | Create & activate new festival event | `ROLE_ADMIN` |
| `POST` | `/api/festivals/{id}/activate` | `FestivalController` | Switch active festival event | `ROLE_ADMIN` |
| `GET/POST/PUT/DELETE` | `/api/volunteers/**` | `VolunteerController` | Volunteer CRUD, stats, CSV import/export | Role-guarded |
| `GET/POST/PUT/DELETE` | `/api/activities/**` | `ActivityController` | Activity slot management | Role-guarded |
| `GET/POST` | `/api/compatibility` | `CompatibilityController` | Fetch & update `(volunteer, activity)` scores | Role-guarded |
| `POST` | `/api/allocation/solve` | `AllocationController` | Execute `BitmaskDpSolver` + `GreedyBaselineSolver` | `ROLE_ADMIN` |
| `GET` | `/api/allocation/result` | `AllocationController` | Fetch latest `AllocationResultDto` | Authenticated |
| `GET/POST` | `/api/attendance/**` | `AttendanceController` | QR generation, scan check-in/out, manual attendance | Role-guarded |
| `GET/POST` | `/api/teams/**`, `/shifts/**`, `/tasks/**`, `/emergency/**`, `/notifications/**` | `OperationsController` | Core operational workflows | Role-guarded |
| `GET/POST` | `/api/certificates/**` | `CertificateController` | 4-template OpenPDF generation, ZIP bulk, revoke, reissue | Role-guarded |
| `GET` | `/api/public/certificates/verify/{certificateId}` | `CertificateController` | Public QR certificate verification | Public |
| `GET` | `/api/live/stream` & `/snapshot` | `CommandCenterController` | Real-time SSE stream & snapshot | Authenticated |

---

## CHAPTER 10: SYSTEM WORKFLOW

1. **Authentication:** User signs in on `/login` (`AuthController.login`), receiving a signed JWT and role (`ROLE_ADMIN`, `ROLE_TEAM_LEADER`, or `ROLE_VOLUNTEER`).
2. **Event & Roster Setup:** Admin selects or creates an event (`CreateEventModal` → `POST /api/festivals`), invites/adds volunteers (`VolunteersPage`), and configures activity slots (`ActivitiesPage`).
3. **Compatibility Matrix:** Admin reviews or edits `(volunteer, activity)` scores and eligibility flags (`AllocationManagementPage` → `POST /api/compatibility`).
4. **Optimal Allocation:** Admin clicks **Generate Optimal Allocation** (`POST /api/allocation/solve`). `AllocationService.solveCurrent()` builds matrices, runs `BitmaskDpSolver.solve()` + `GreedyBaselineSolver.solve()`, persists `AllocationRunEntity` and `AssignmentEntity` rows, broadcasts an SSE update, and returns `AllocationResultDto`.
5. **Downstream Operations:** Results appear on `/admin/results`, Team Leaders manage attendance/swaps/tasks, and Volunteers view their assignment, tilting QR pass, shift countdown, and issued PDF certificates.

---

## CHAPTER 11: TESTING AND VALIDATION

Automated verification was executed using **JUnit 5** and **Spring MockMvc** (`mvn test`, **14/14 tests passing, 0 failures, 0 errors, 0 skipped**):

| Test ID | Test Class & Method | Scenario | Expected & Actual Result | Status |
|---|---|---|---|---|
| `T-01` | `BitmaskDpSolverTest.testNormalAllocation` | 3 volunteers × 3 mandatory slots | `feasible = true`, `totalScore = 28`, 3 assignments | **PASSED** |
| `T-02` | `BitmaskDpSolverTest.testDpBeatsGreedyOnCompetingScores` | `[[10,9],[9,1]]` competing scores | DP = `18`, Greedy = `11`, `dpAdvantage = 7` | **PASSED** |
| `T-03` | `BitmaskDpSolverTest.testNegativeScoresMandatoryAndOptional` | Negative scores under mandatory vs optional | `-5` (mandatory), `0` (optional) | **PASSED** |
| `T-04` | `BitmaskDpSolverTest.testImpossibleMandatoryAllocation` | 2 volunteers, 3 mandatory slots | `feasible = false`, `totalScore = null` | **PASSED** |
| `T-05` | `BitmaskDpSolverTest.testIncompatiblePairRespected` | `(0,0)` marked `compatible = false` | Blocked `(0,0)`, optimal valid score = `7` | **PASSED** |
| `T-06` | `BitmaskDpSolverTest.testEmptyBoundaries` | 0 volunteers / 0 slots | `false` for 0 vols + 2 mandatory; `true` (`0`) for 0 slots | **PASSED** |
| `T-07` | `BitmaskDpSolverTest.testMaxSlotsGuardThrowsValidationException` | `S = 21 > MAX_SUPPORTED_SLOTS (20)` | Throws `ValidationException` | **PASSED** |
| `T-08` | `BitmaskDpSolverTest` (randomized brute-force equivalence) | Random `V, S` matrices vs `BruteForceReferenceSolver` | Exact score match across all cases | **PASSED** |
| `T-09` | `AllocationControllerIntegrationTest` (2 tests) | `/api/allocation/solve`, `/result`, `/statistics` | HTTP 200 & valid JSON DTOs | **PASSED** |
| `T-10` | `SecurityAndOperationsTest` (2 tests) | Role-based access & operational endpoints | Unauthorized blocked (401/403), authorized 200 | **PASSED** |
| `T-11` | `CertificateAndVolunteerUpgradeTest` (2 tests) | Volunteer stats/export & PDF/ZIP certificates | HTTP 200 & valid PDF/ZIP outputs | **PASSED** |

*Table 11.1: Verified automated test suite results (`mvn test`: 14/14 passed).*

Frontend production bundling was also verified via `npm run build` (`vite build`: `2674` modules transformed, exit code `0`).

---

## CHAPTER 12: RESULTS AND DISCUSSION

- **Functional Results:** All three role-based portals (Admin, Team Leader, Volunteer) operate against live Spring Boot REST APIs and Flyway-managed SQL tables.
- **Algorithmic Results:** `BitmaskDpSolver` guarantees global optimality on all tested matrices, outperforms `GreedyBaselineSolver` on competing-score matrices (`18` vs `11` on `T-02`), and reconstructs full volunteer-to-activity mappings with sub-millisecond execution on the default 8-volunteer × 8-activity festival (`2,304` theoretical states).

---

## CHAPTER 13: LIMITATIONS AND FUTURE ENHANCEMENTS

### Actual Limitations
1. **Exponential Slot Bound:** `BitmaskDpSolver` caps `MAX_SUPPORTED_SLOTS = 20` because $2^S$ grows exponentially.
2. **Default In-Memory H2:** Runs in-memory by default (`jdbc:h2:mem:festivalflow`) unless switched to PostgreSQL via `--spring.profiles.active=postgres`.

### Future Enhancements
- Min-Cost Max-Flow (MCMF) or Hungarian algorithm fallback when $S > 20$.
- Multi-day time-window conflict graphs and automated email/SMS notifications.

---

## CHAPTER 14: CONCLUSION

FestivalFlow demonstrates how **Bitmask Dynamic Programming**, **Subset Dynamic Programming**, and **State Compression** solve a real-world combinatorial staffing problem inside a complete, secure, full-stack Java 21 + Spring Boot + React application. The solver guarantees mathematical optimality, enforces real operational constraints, and powers live festival workflows end-to-end.

---

## REFERENCES

1. Oracle Corporation, *Java 21 Language & API Documentation*, `https://docs.oracle.com/en/java/javase/21/`
2. VMware / Broadcom, *Spring Boot 3.3.5 & Spring Security Reference Documentation*, `https://spring.io/projects/spring-boot`
3. Meta Platforms, *React 18 Documentation*, `https://react.dev/`
4. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C., *Introduction to Algorithms* (Dynamic Programming & Bitmasking concepts)
5. LibrePDF, *OpenPDF 2.0.3*, & Google, *ZXing 3.5.3*

---

## APPENDIX: PROFESSOR VIVA PREPARATION (KEY QUESTIONS & ANSWERS)

1. **What is the DP state?** `dp[i][mask]` = maximum compatibility score after processing the first `i` volunteers with activity subset `mask` filled (`dp[0][0] = 0`).
2. **How do you prevent double-booking a slot?** Check `if ((mask & (1 << j)) != 0) continue;`.
3. **How do you mark a slot as filled?** `int newMask = mask | (1 << j);`.
4. **How are Bitmask DP and Subset DP related in your code?** Both live in `BitmaskDpSolver.java`: `dp[i][mask]` compresses slot subsets into a bitmask, and `tryMultiSlotSubsetDp` enumerates valid submasks `(sub - 1) & availableCompatMask` when `maxCap > 1`.
5. **What is the complexity?** $O(V \cdot S \cdot 2^S)$ time for 1-to-1 slots ($O(V \cdot 3^S)$ worst-case for multi-slot), and $O(V \cdot 2^S)$ space, with `MAX_SUPPORTED_SLOTS = 20`.
6. **How is the final mapping reconstructed?** Walking backward from `dp[V][bestMask]` using `parentMask` and `chosenSlotsMask` in `reconstructAssignments()`.
