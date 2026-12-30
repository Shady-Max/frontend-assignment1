# XAIBench

XAIBench is a modular research analytics single-page application for configuring simulated explainable AI experiments, monitoring execution, and comparing evaluation results in computer vision.

The project demonstrates feature-based frontend architecture, component design patterns, and asynchronous state management. It was developed for **Assignment 1: Design and Implementation of a Modular Frontend Application Architecture**.

> All evaluation results are synthetic demonstration data. XAIBench does not execute neural networks, explanation algorithms, or scientific evaluations.

## Features

- **Profile selection:** three demonstration profiles with independent research workspaces, session restoration, and protected routes.
- **Dashboard:** project and experiment statistics, recent experiments, and execution status visualization.
- **Projects:** create, view, edit, and delete research projects.
- **Experiments:** configure models, datasets, explanation methods, and metrics; monitor simulated execution, cancellation, failure, and history.
- **Results:** inspect aggregate evaluation values, filter results, and compare two completed executions using tables and charts.
- Persistent browser storage and light/dark themes.

## Technology stack

| Technology                    | Purpose                                          |
| ----------------------------- | ------------------------------------------------ |
| React, TypeScript             | Component-based frontend development             |
| Vite                          | Development server and production build          |
| Material UI                   | User interface components and theming            |
| React Router                  | Navigation and protected routes                  |
| Redux Toolkit                 | Global application state                         |
| RTK Query                     | API requests, caching, invalidation, and polling |
| Mock Service Worker (MSW)     | Simulated REST API                               |
| LocalStorage                  | Browser-based persistence                        |
| Recharts                      | Data visualization                               |
| Vitest, React Testing Library | Automated testing                                |
| ESLint                        | Static code analysis                             |

## Getting started

### Prerequisites

- Node.js 22.12 or later
- npm
- A browser with service workers and LocalStorage enabled

### Installation and development

From the project root:

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:5175](http://127.0.0.1:5175).

No external backend, API keys, or database setup is required. Internet access is required to install dependencies; runtime assets are local.

### Production build

```sh
npm run build
npm run preview
```

Open [http://127.0.0.1:4175](http://127.0.0.1:4175). The mock API works in both development and preview modes. Browser storage is origin-specific, so these modes maintain separate demo data.

## Usage

1. Select Alex Morgan, Sam Taylor, or Jordan Lee. No password is required.
2. Open **Projects** and create or select a research project.
3. Select **Configure experiment → New experiment** and choose models, one dataset, explanation methods, evaluation metrics, and 1–100 demonstration samples.
4. Save the experiment and start execution. Simulated execution takes approximately eight seconds and supports progress monitoring, cancellation, controlled failure, and reload recovery.
5. Open **View results** to inspect aggregate values, filter results, or compare another completed execution.
6. Use the application header to switch profiles, log out, or change the theme.

The predefined Grad-CAM option is incompatible with ViT. Dataset mismatches produce comparison warnings. Each execution preserves a copy of its configuration, so editing an experiment does not alter historical results. Active executions must be cancelled before deleting their associated project or experiment.

## Architecture

XAIBench uses feature-based architecture with internal layers and Container/Presenter separation on key screens.

| Module         | Responsibility                                               |
| -------------- | ------------------------------------------------------------ |
| Authentication | Profile selection, session restoration, and route protection |
| Dashboard      | Derived statistics and execution status visualization        |
| Projects       | Research project management                                  |
| Experiments    | Configuration, validation, execution, and history            |
| Results        | Aggregate visualization and comparison                       |

```mermaid
flowchart TD
    App[Application shell and router] --> Features[Feature modules]
    Features --> UI[Containers and presenters]
    UI --> API[RTK Query API]
    UI --> State[Redux profile state]
    API --> MSW[MSW REST handlers]
    MSW --> Service[Mock backend service]
    Service --> Repo[Repository interface]
    Repo --> Storage[LocalStorage]
```

Feature containers coordinate requests and application logic, while presenters render data through props. Shared components and hooks provide reusable behavior. Redux Toolkit manages the current profile, RTK Query manages API-owned data, and local React state handles temporary forms and filters.

Cache invalidation and active-execution polling synchronize independent screens. The mock backend accesses persistent data through a repository interface rather than exposing browser storage to presentation components.

### Project structure

```text
src/
├── app/       # Layouts, providers, routing, and store
├── features/  # Auth, dashboard, projects, experiments, results
├── shared/    # API, domain, components, hooks, and theme
├── mocks/     # REST handlers, data, repositories, services, simulator
└── test/      # Automated tests
```

## Testing and verification

```sh
npm run typecheck
npm run lint
npm run test
npm run build
```

The test suite covers profile isolation and restoration, project and experiment management, configuration validation, execution lifecycle, reload recovery, deterministic results, comparison, persistence, and RTK Query cache updates.

Assignment 1 recorded verification: typecheck, lint, and production build passed; all 36 automated tests passed. Browser checks covered the main research workflow, profile switching, reload recovery, theme persistence, controlled failure, and cancellation. The production build reported a bundle-size advisory.

## Assignment 2 performance

Results includes a virtualized sample table for execution A,
with the existing metric/model/method filters, score sorting, and record details.
Sample records are generated on demand from the saved execution configuration
using the same values as the aggregate results; only aggregates remain persisted.
The maximum sample count is now 500. Two models × two methods × 500 samples
produce 2,000 table records for each selected metric.

See [the baseline guide](assignment-2/BASELINE.md) for dataset setup, actual
measurements, evidence, verification, and remaining React DevTools Profiler steps.
The baseline is preserved in a separate directory. This working branch now includes
memoization, sample-table virtualization, and lazy routes. See
[optimization results and profiling instructions](assignment-2/OPTIMIZATION.md).

## Limitations

- Authentication is simulated and is not suitable for production security.
- All evaluation values are synthetic and cannot support scientific conclusions.
- Research resources and metric definitions are predefined.
- Comparison supports two completed executions at a time.
- LocalStorage is quota-limited and does not provide multi-tab synchronization.
- The production bundle includes the UI library, charting library, and mock backend.

To reset demonstration data, remove the `xaibench-lite.database.v1` key in browser developer tools and reload the application.
