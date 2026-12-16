# Assignment edition requirements

The five modules exceed the assignment's minimum of three independent features. The implementation preserves modularity, Container/Presenter, shared logic, global state, REST asynchrony, loading/error/retry, predictable communication, diagrams, and architectural evaluation.

## Behavior

- **Auth:** list three profiles, select through the mock API, restore the session, logout/switch, protected routes, clear old API cache. Profiles have equal capabilities and separate projects/results. Selection is simulated authentication, not production security.
- **Dashboard:** accessible personal projects, experiment count, active/completed/failed executions, recent experiments/results links, status distribution. All values derive from API data.
- **Projects:** list/create/edit/detail/delete; project detail lists experiments. Fields include profileId, createdAt, updatedAt. Deletion cascades experiments, executions, and results, and is rejected while associated executions are active.
- **Experiments:** list/create/edit/delete/detail; models, one dataset, methods, metrics, and sample count; required selections and CNN compatibility validation; combination count; eight-second execution/history with queue/running/completed/failed/cancelled, cancellation, controlled failure, new executions, copied configuration, reload recovery. Only active lists poll.
- **Results:** synthetic aggregate mean/population std/sample count, table/chart, metric/model/method filters, optional second completed execution, dataset mismatch/missing metric warnings. Definitions are predefined, so there is no mutable metric-version compatibility system.
- **Shared UI:** header profile display/switch, persisted theme toggle, Snackbar feedback and inline API errors, pending controls, confirmations, responsive navigation.

Catalog: ResNet-50, VGG-16, ViT-B/16; ImageNet/CIFAR-10 demonstration subsets; Grad-CAM, Integrated Gradients, LIME, Occlusion; Deletion AUC, Insertion AUC, Infidelity. Catalog entries have only identity, kind, name, and basic architecture compatibility. Grad-CAM with ViT is rejected.

Config retains the original concise field names `models`, `dataset`, `methods`, `metrics`, and `sampleLimit`; these correspond to selected resource IDs and demonstration sample count. No user seed or parameter editor remains. Aggregates derive from transient numeric samples inside the generator; individual image records are neither returned nor stored.

## REST API

| Endpoint                                                     | Behavior                                   |
| ------------------------------------------------------------ | ------------------------------------------ |
| `GET /api/profiles`                                          | Predefined demonstration profiles          |
| `GET /api/auth`                                              | Current session/profile or null            |
| `POST /api/auth`                                             | Select profile using `{profileId}`         |
| `DELETE /api/auth`                                           | Logout                                     |
| `GET /api/projects[/:id]`                                    | Current profile's projects/detail          |
| `POST /api/projects`, `PATCH/DELETE /api/projects/:id`       | Create/edit/delete project                 |
| `GET /api/resources`                                         | Fixed predefined metadata                  |
| `GET /api/experiments[/:id]`                                 | Current profile's configurations/detail    |
| `POST /api/experiments`, `PATCH/DELETE /api/experiments/:id` | Create/edit/delete experiment              |
| `GET /api/runs[/:id]`                                        | Current profile's execution history/detail |
| `POST /api/runs`                                             | Start from `{experimentId, fail}`          |
| `POST /api/runs/:id/cancel`                                  | Cancel active execution                    |
| `GET /api/runs/:id/results`                                  | Completed synthetic aggregate results      |
| `GET/PATCH /api/theme`                                       | Shared persistent dark/light preference    |

Transport has fixed 180 ms latency. `x-user` identifies the selected profile and must match the stored simulated session. All project, experiment, and execution requests are filtered/checked for that profile. The mock supports `x-demo-error: true` for deterministic HTTP 503 tests; there are no random failures. Removed endpoints do not exist.

Persistence uses `xaibench-lite.database.v1` for session, personal projects, configurations, executions/results, and theme. Invalid JSON/schema version regenerates demo data. The original application's key is untouched. The repository adapter is the only code accessing LocalStorage; the UI uses queries and mutations.
