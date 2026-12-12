# 🎪 FestivalFlow
### Intelligent Festival Volunteer Allocation & Management System

<div align="center">

![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=21&duration=3000&pause=1000&color=00D4AA&center=true&vCenter=true&width=750&lines=Smarter+Volunteer+Allocation.;Powered+by+Bitmask+Dynamic+Programming.;Optimized+with+Subset+DP.;Engineering+Better+Festival+Experiences.)

**Transforming complex festival volunteer allocation into an intelligent optimization problem.**

[Overview](#-overview) • [Features](#-key-features) • [Algorithms](#-algorithmic-engine) • [Architecture](#-system-architecture) • [Documentation](#-documentation)

<br/>

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![DSA](https://img.shields.io/badge/DSA-Dynamic_Programming-00C4A7?style=for-the-badge)
![Algorithm](https://img.shields.io/badge/Algorithm-Bitmask_DP-7C3AED?style=for-the-badge)
![Status](https://img.shields.io/badge/Project-Academic_Engineering-2563EB?style=for-the-badge)

</div>

---

## 🌟 Overview

**FestivalFlow** is an intelligent festival volunteer allocation and management system designed to simplify the complex process of assigning volunteers to different festival activities.

Traditional volunteer allocation often involves manual decisions, repetitive coordination, scheduling conflicts, and inefficient distribution of available resources.

FestivalFlow approaches this challenge as an optimization problem.

At its core is a Java-based allocation engine that uses **Bitmask Dynamic Programming and Subset Dynamic Programming** to explore valid assignment combinations and identify an allocation with the highest total compatibility score while respecting supported constraints.

The project combines algorithmic problem-solving with a practical volunteer management experience.

## 🎯 Problem Statement

Organizing a festival requires volunteers across multiple activities, including:

- Registration
- Stage Management
- Photography
- Event Coordination
- Other festival responsibilities

Every volunteer may have different skills, preferences, availability, and compatibility with different activities.

The challenge is to determine an allocation that:

- Maximizes the overall compatibility score.
- Respects volunteer assignment capacity.
- Fulfills mandatory activity requirements.
- Avoids invalid assignments.
- Produces a reconstructable allocation result.

**FestivalFlow solves this challenge using Dynamic Programming and bit-level state representation.**

## ✨ Key Features

The following describes the intended product feature areas; refer to the implemented application for the currently available functionality.

| Feature | Purpose |
|---|---|
| Volunteer Management | Manage volunteer information |
| Activity Management | Organize festival activities |
| Intelligent Allocation | Optimize volunteer assignments |
| Compatibility Scoring | Evaluate volunteer-activity suitability |
| Shift Scheduling | Organize volunteer shifts |
| Attendance & QR Check-in | Support volunteer attendance |
| Emergency Replacement | Handle replacement workflows |
| Volunteer Self-Service | Provide volunteer-facing access |
| Certificate Generation | Support participation certificates |
| Live Command Center | Present event operations |
| Task Management | Organize assigned responsibilities |
| Notifications | Communicate important updates |

## 🧠 Algorithmic Engine

The most important engineering component of FestivalFlow is its allocation optimization engine.

### 1. Bitmask Dynamic Programming

Bitmasking represents a collection of activity slots using individual bits of an integer.

For example:

| Activity | Bit Position |
|---|---|
| Registration | 0 |
| Stage Management | 1 |
| Photography | 2 |

A mask of `101` in binary represents Registration and Photography.

This compact representation allows the algorithm to track which activities have already been assigned.

### 2. Subset Dynamic Programming

Subset DP extends the allocation process by enumerating valid subsets of compatible activities.

This is particularly useful when a volunteer can be assigned multiple activities subject to a maximum capacity.

The transition can examine different valid subsets instead of considering only one activity at a time.

### 3. DP State

The solver uses the conceptual state:

`dp[i][mask]`

Where:

- `i` represents the number of volunteers already processed.
- `mask` represents the set of activities currently filled.
- The DP value represents the best score achievable for that state.

The actual implementation and state conventions are documented in the source code.

### 4. Optimal Path Reconstruction

Finding the maximum score is not sufficient.

FestivalFlow also needs to identify which volunteer received which activity.

Parent-state information and chosen-slot information are used to reconstruct the allocation path.

### 5. Mandatory Activity Validation

Mandatory activities must be included in the final allocation.

The bitmask validation condition is:

```java
(mask & mandatoryMask) == mandatoryMask
```

This verifies that every mandatory activity is present in the final state.

## ⚙️ Algorithm Execution Flow

```mermaid
flowchart TD
    A([Start Allocation]) --> B[Read Volunteers and Activities]
    B --> C[Build Compatibility Information]
    C --> D[Generate Mandatory Activity Mask]
    D --> E[Initialize DP States]
    E --> F[Process Volunteers]
    F --> G{Volunteer Capacity}
    G -->|One Slot| H[Single-Slot Bitmask Transition]
    G -->|Multiple Slots| I[Subset Enumeration]
    H --> J[Update DP States]
    I --> J
    J --> K{More Volunteers?}
    K -->|Yes| F
    K -->|No| L[Find Best Feasible Final State]
    L --> M[Validate Mandatory Activities]
    M --> N[Reconstruct Assignments]
    N --> O([Return Allocation Result])
```

## 🏗️ System Architecture

FestivalFlow separates the user-facing volunteer management experience from the allocation optimization logic.

```mermaid
flowchart TB
    U[Administrator / Volunteer]
    U --> FE[Frontend Interface]
    FE --> API[Application Interface]
    API --> S[Allocation and Management Logic]
    S --> DP[Bitmask DP Solver]
    DP --> SUB[Subset Enumeration]
    DP --> REC[Assignment Reconstruction]
    S --> DB[(Persistent Data Storage)]
    REC --> RESULT[Allocation Result]
    RESULT --> FE
```

*Note: This is a conceptual architecture diagram. Refer to the actual project source for the verified implementation layers and technologies.*

## 🛠️ Technology Stack

| Technology | Responsibility |
|---|---|
| Java | Core programming language and allocation engine |
| Bitmask DP | Compact optimization state representation |
| Subset DP | Multi-activity assignment transitions |
| Maven | Java project build management |
| Web Interface | Volunteer management experience |

Additional frontend, backend, database and deployment technologies should be listed here according to the actual project configuration.

## 📊 Why Dynamic Programming?

| Approach | Characteristics |
|---|---|
| Manual Allocation | Depends heavily on human decisions |
| Greedy Approach | Makes locally attractive decisions |
| Bitmask DP | Explores states systematically |
| Subset DP | Evaluates combinations of compatible activities |

Dynamic Programming is particularly valuable when a locally attractive assignment may prevent a better overall allocation.

## 📁 Project Structure

The following is an illustrative structure. Replace it with the actual repository tree before publishing.

```text
FestivalFlow/
│
├── backend/
│   └── src/
│       └── main/
│           └── java/
│
├── frontend/
│   ├── src/
│   ├── components/
│   └── pages/
│
├── docs/
│   ├── architecture/
│   ├── algorithms/
│   └── screenshots/
│
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Java Development Kit 21
- Maven
- Node.js and npm, if required by the frontend
- Git

### Clone the Repository

```bash
git clone https://github.com/AtharvaGahine11/FestivalFlow.git

cd FestivalFlow
```

### Running the Application

Follow the setup instructions in the respective backend and frontend directories.

Add the verified commands, configuration variables and database setup instructions for the actual project before publishing this section.

## 📸 Application Preview

Add genuine screenshots of the implemented application below.

| Dashboard | Volunteer Management |
|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/volunteers.png` |

| Allocation Engine | Allocation Results |
|---|---|
| `docs/screenshots/allocation.png` | `docs/screenshots/results.png` |

## 📚 Documentation

The project documentation covers:

- Problem definition and requirements.
- System architecture.
- Technology stack.
- Database design.
- Bitmask Dynamic Programming.
- Subset Dynamic Programming.
- Submask enumeration.
- DP state transitions.
- Optimal path reconstruction.
- Mandatory activity constraints.
- Complexity analysis.
- Testing and validation.
- Limitations and future enhancements.

## 🔮 Future Enhancements

Potential future improvements include:

- More advanced scheduling constraints.
- Improved large-scale optimization.
- Enhanced analytics and reporting.
- Expanded volunteer performance insights.
- Advanced event monitoring.
- Improved automated testing.
- Production deployment.

## 🎓 Academic Context

**Project:** FestivalFlow – Festival Volunteer Allocation and Management System

**Subject:** Data Structures and Algorithms III

**Domain:** Algorithm Design, Dynamic Programming and Full-Stack Development

**Developed by:** Atharva Pravin Gahine

**Institution:** ITM Skills University

## 👨‍💻 Author

<div align="center">

### Atharva Pravin Gahine

Full Stack Developer | Java Developer | DSA Enthusiast

[![GitHub](https://img.shields.io/badge/GitHub-AtharvaGahine11-181717?style=for-the-badge&logo=github)](https://github.com/AtharvaGahine11)

</div>

---

<div align="center">

**Built with logic. Optimized with algorithms. Designed for better festival experiences.**

⭐ If you find this project interesting, consider giving it a star!

</div>