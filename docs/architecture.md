# Simplified architecture

Five feature modules remain: **auth, dashboard, projects, experiments, results**. The app reuses the original React/TypeScript, MUI, Vite, Redux/RTK Query, MSW, LocalStorage, and Recharts stack. Feature ownership and meaningful internal layers remain, while optional research-platform functionality is removed.

## Overall architecture

```mermaid
flowchart LR
 App[App router / providers / shell] --> Container[Feature containers and pages]
 Container --> View[Props-driven presenters / shared UI]
 Container --> Endpoints[Feature injected endpoints]
 Endpoints --> Base[One RTK Query base API]
 Base --> REST[fetch /api requests]
 REST --> MSW[MSW handler / fixed latency]
 MSW --> Backend[Backend rules and orchestration]
 Backend --> Simulator[Clock reconciliation / aggregate generator]
 Backend --> Contract[Repository interface]
 Contract --> Local[LocalRepository / versioned LocalStorage]
```

There is no direct UI access to mock repositories or LocalStorage. Backend receives the shared Repository contract through its constructor; tests inject memory storage. This small dependency inversion boundary makes persistence replaceable without a generic service framework.

## Feature relationships

```mermaid
flowchart TD
 Auth[Auth public API / Redux profile] --> App[App composition]
 Projects[Projects public API] --> Experiments[Experiment screens]
 Projects --> Dashboard[Dashboard container]
 ExperimentAPI[Experiments public API / useExecutions] --> ProjectsPage[Project detail]
 ExperimentAPI --> Dashboard
 ExperimentAPI --> Results[Results container]
 ExperimentAPI --> App
 Results --> Presenter[Results presenter]
 Shared[Shared domain / UI / theme / hooks] --> App
```

Features use public `index.ts` exports for cross-feature hooks. Screen composition uses separate `routes.ts` exports where needed to avoid importing page-level dependencies through API entry points. Shared code depends on no feature. The router is the only place that composes all screens. Results has no separate comparison module; Experiments owns execution controls and history.

## Structure and responsibilities

| Path                                             | Responsibility                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `src/app/layouts`                                | Responsive shell, profile/theme controls, transient completion feedback                          |
| `src/app/providers`                              | Reused MUI theme and Snackbar context                                                            |
| `src/app/router`, `store`                        | Protected routes, one-time session restoration, Redux composition                                |
| `src/features/auth`                              | Profile selection, session REST endpoints, selected profile slice                                |
| `src/features/dashboard`                         | Query container and props-driven statistics/chart presenter                                      |
| `src/features/projects`                          | CRUD API/page and reusable project selection hook                                                |
| `src/features/experiments`                       | Configuration presenter/container, validation usage, execution page, API, polling hook           |
| `src/features/results`                           | Result API, selection/filter container, table/chart presenter                                    |
| `src/shared/domain`                              | Small entity types, validation, active-status/comparison rules, repository interface             |
| `src/shared/api`, `components`, `hooks`, `theme` | Base API, reusable async/confirmation UI, typed store hooks, feedback context, theme endpoint    |
| `src/mocks`                                      | Predefined resource/seed data, REST handlers, backend services, clock simulator, storage adapter |
| `src/test`                                       | Domain/persistence, real REST/cache integration, route gate, and polling tests                   |

`DashboardContainer` retrieves independent feature data; `DashboardView` computes display statistics and renders props. `ExperimentsContainer` orchestrates forms/mutations; `ExperimentForm` renders selections. `ResultsContainer` selects completed executions and filters aggregate rows; `ResultsView` renders charts/tables without fetching. Simple CRUD/detail screens combine orchestration and rendering to avoid empty wrappers.

## State ownership

Redux's auth slice stores the selected profile. RTK Query owns API data and request states. Local React state owns drafts, dialogs, failure toggle, metric/model/method filters, comparison choice, and transient Snackbars. Project/result selections use URL query parameters. LocalStorage lives only behind the mock repository. The theme is one persistent global preference accessed through a shared endpoint, not a dedicated feature module.

## Execution lifecycle

```mermaid
stateDiagram-v2
 [*] --> Queued: validate / copy configuration
 Queued --> Running: elapsed >= 0.7 seconds
 Running --> Completed: elapsed >= 8 seconds / store aggregates
 Running --> Failed: elapsed >= 8 seconds / controlled failure
 Queued --> Cancelled: cancel
 Running --> Cancelled: cancel
 Completed --> [*]
 Failed --> [*]
 Cancelled --> [*]
```

Starting another execution creates a new record from the current experiment. Terminal records do not change. A request after a long pause may reconcile directly to the terminal state. No worker, queue infrastructure, configuration hash, or versioning layer is involved. Each execution stores a copied Config object and completed aggregates; predefined resource definitions do not change.

## Cross-feature updates

```mermaid
sequenceDiagram
 participant User
 participant Experiments
 participant Query as RTK Query shared cache
 participant Mock as MSW / backend
 participant Dashboard
 participant Results
 User->>Experiments: Start execution
 Experiments->>Mock: POST /api/runs
 Mock-->>Experiments: Queued execution
 Experiments->>Query: Invalidate Runs / Results
 Query->>Mock: Refresh subscribed execution list
 Query-->>Dashboard: Active count updates
 loop While an execution is active
 Query->>Mock: Poll GET /api/runs (800 ms)
 Mock->>Mock: Reconcile elapsed time
 end
 Mock-->>Query: Completed + persisted aggregates
 Query-->>Experiments: History / status update
 Query-->>Dashboard: Completed count updates
 Query-->>Results: Execution becomes selectable
 Query->>Query: Stop polling terminal list
 User->>Results: Select completed execution
 Results->>Mock: GET /api/runs/:id/results
```

The shell observes status transitions and displays a transient toast. New projects/experiments invalidate their respective cache tags. Profile switching resets the entire API cache before displaying the next workspace. One-time restoration prevents stale startup session data from signing the previous profile back in after logout.
