# XAIBench — Assignment Edition

A simplified research analytics SPA for **Assignment 1: Design and Implementation of a Modular Frontend Application Architecture**. This independent copy reuses the original XAIBench design and architecture while retaining five functional modules.

**All evaluation values are synthetic demonstration data. No neural network, explanation algorithm, or scientific evaluation runs.**

## Run

Requires Node.js 22.12+ and npm. From this directory:

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5175**. Port 5175 is fixed so the original application can run separately. The package is `xaibench-lite`; the displayed application name remains XAIBench. Use localhost with service workers and LocalStorage enabled. No API key or real backend is needed. npm requires Internet access for installation; runtime assets are local.

```sh
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

Preview uses port 4175. Storage belongs to an origin, so dev and preview have separate demo data. The bundled MSW worker runs in both modes. To reseed only this edition, remove the `xaibench-lite.database.v1` key through browser developer tools and reload.

## Use

1. Select **Alex Morgan**, **Sam Taylor**, or **Jordan Lee**. No credentials are required. Each profile owns a separate set of projects and experiments with equal capabilities.
2. Open **Projects**, create a project, and open it.
3. Select **Configure experiment → New experiment**. Choose models, one dataset, methods, metrics, and 1–100 demonstration samples. ViT does not support the predefined Grad-CAM option.
4. Save and start execution. It completes after approximately eight seconds. Progress and history live in the Experiments module; cancellation and a controlled failure toggle are included. Reload recovery is supported.
5. Open **View results**. Select a metric, filter models/methods, and optionally compare another completed execution. Dataset mismatches produce a warning.
6. Use the header to switch profiles/logout or toggle the persisted light/dark theme. Switching clears all API cache entries before showing the next profile's workspace.

Every execution keeps an ordinary copied configuration and stores aggregate results on completion. Editing an experiment does not rewrite previous results. Project/experiment deletion cascades associated history and results; active executions must be cancelled first. Seeded projects contain configurations and completed results so the defense can begin immediately.

## Five modules and architecture

| Module         | Responsibility                                                     |
| -------------- | ------------------------------------------------------------------ |
| Authentication | Profile selection, restored session, protected routes              |
| Dashboard      | Derived counts, recent experiments, status chart                   |
| Projects       | Personal project CRUD and experiment links                         |
| Experiments    | Configuration, validation, predefined resources, execution/history |
| Results        | Aggregate table/chart, filters, optional two-execution comparison  |

The implementation retains feature-based internal layers, Container/Presenter examples, explicit public interfaces, one RTK Query API with injected endpoints, Redux profile state, MSW REST handlers, and a small repository abstraction. Local forms/filters use React state. API cache invalidation and active-only polling synchronize independent screens. Material UI Snackbars replace persistent notifications.

Removed code includes editable registries, roles/membership, collaboration, archival, cloning, custom parameters, configuration hashes, individual image results/predictions/heatmaps, the explorer, exports, persistent notifications, and dedicated settings. Runs and comparison are integrated into Experiments and Results respectively.

## Documentation

- [Architecture, structure, and four Mermaid diagrams](docs/architecture.md)
- [Requirements and REST endpoints](docs/requirements.md)
- [Evaluation, validation, and limitations](docs/evaluation.md)
- [Assignment coverage and simplification notes](docs/assignment-coverage.md)
- [Six-page technical report](docs/technical-report.html) — open in a browser; print A4 at 100% with browser headers/footers disabled. Personal details remain placeholders.
- [5–7 minute defense guide with source paths](docs/defense-guide.md)

## Verification and limits

The lite edition has a separate lockfile/install, storage key, and server port. The original `../xaibench` source/configuration/assets/documentation are preserved; no repository is published.

Validation: `npm ci`, typecheck, lint, tests, and build are run independently in this directory. The focused suite covers profile selection/switching/restoration, isolation, CRUD/cascades, validation, lifecycle/reload/cancellation/failure, copied configurations, deterministic aggregates, comparison, persistence, real MSW/RTK Query cache invalidation, route restoration, and stopping polling. See [evaluation](docs/evaluation.md) for actual results and browser checks.

This is simulated authentication without production security. LocalStorage is editable and quota-limited, with no multi-tab synchronization. Resource/metric definitions are fixed; results are deterministic synthetic aggregates; comparison is limited to two executions. The main production chunk remains large because MUI, Recharts, and the demo backend are bundled. Publishing a GitHub repository and delivering the oral defense remain student submission steps.
