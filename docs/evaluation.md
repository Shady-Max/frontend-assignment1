# Architectural evaluation and verification

## Design justification

Feature-based organization keeps changes near their purpose. An experiment change involves its API, form, container, execution page, and polling hook; it does not require searching several global folders. Public feature APIs define allowed dependencies. Internal layers preserve separation of concerns without forcing every small page into wrapper components.

Traditional layer-based organization (`components`, `pages`, `services`, `reducers`) can be simpler for one or two screens. As the application grows, one functional change spans all global layers and feature ownership becomes less clear. Five focused modules justify explicit boundaries. The assignment edition retains these boundaries while removing roles, editable registries, image workflows, exports, and persistent notification/settings services.

Redux stores the current profile; RTK Query supplies shared server cache, request states, invalidation, and polling. Context alone would suffice for a simple theme/session but would require hand-written cache coordination across dashboard, experiments, and results. Local React state is preferable for temporary drafts and filters. A Snackbar context is deliberately transient and not a persistent domain model.

Dependency inversion remains small and concrete: Backend accepts the Repository interface; LocalRepository implements browser persistence, while tests use memory. UI consumes REST-facing hooks rather than repository methods. The original global theme, Material UI design, form/confirmation patterns, session gate, and deterministic number generation are reused in a simpler domain.

## Practical limits

This is a single-origin browser demo, not production authentication. LocalStorage is editable, quota-limited, and rewritten as one document; there is no concurrent-tab synchronization or real backend. Real deployments would require authenticated server sessions, pagination, durable results, runtime request schemas, and job execution infrastructure.

Results are deterministic synthetic aggregates for fixed resources. No model, image, prediction, heatmap, or scientific metric is executed. The generator uses resource positions and a fixed seeded number generator, with no configuration hashing or user seed infrastructure. Mean and population standard deviation derive from short-lived numeric arrays. Only aggregates persist. Two executions can be compared; dataset mismatch warnings do not establish scientific comparability.

The large production bundle remains a tradeoff from MUI, Recharts, and the always-enabled mock backend. Route-level splitting could improve initial load but was intentionally deferred to keep this simplification focused. The installed ESLint major emits an npm maintenance deprecation; lint still runs successfully. Dependencies are locked rather than changed solely to chase newer majors.

## Automated verification

Commands are run inside `xaibench-lite`, independently of the original installation:

| Command                       | Actual result                                      |
| ----------------------------- | -------------------------------------------------- |
| `npm ci --no-audit --no-fund` | Passed; independent locked dependency installation |
| `npm run typecheck`           | Passed                                             |
| `npm run lint`                | Passed                                             |
| `npm run test`                | Passed: 36 tests in 4 files                        |
| `npm run build`               | Passed with large-chunk advisory                   |
| `npm run dev`                 | Vite served port 5175 successfully                 |

The tests cover profile selection/restoration/switching/logout and isolation; project/experiment CRUD and cascading deletion; active-execution deletion protection; required selections and compatibility; queue/running/completed/cancelled/failed lifecycle; reload reconciliation; repeated execution identity; copied historical configuration; deterministic aggregates; dataset comparison; independent storage; actual MSW/RTK Query invalidation across project, experiment, execution, and result endpoints; rendered profile selection; visible validation/errors; route-gate restoration; and stopping polling after terminal status.

The route-gate test protects against stale session cache restoring a logged-out profile. REST integration tests use the real handlers and Redux store, not repository access from components. No security audit, full cross-browser suite, or accessibility certification is claimed.

## Browser smoke test

Verified profile selection → dashboard → create project → create experiment with multiple models/methods/metrics → start → observe progress → reload during execution → completed history → view aggregate table/chart → compare with a seeded completed execution. Also verified theme change/reload persistence and switching to Jordan's separate dashboard. Initial loading and empty-project states appeared. API-error/retry behavior is exercised in automated tests. No console errors or warnings occurred during the smoke workflow.

The original application's preservation is checked by comparing file inventories and SHA-256 content hashes against the baseline captured before copying. Generated dependency/build/cache directories and existing Git metadata are excluded from the copy and baseline. Source/configuration/assets/documentation are never edited in the original.

## Final verification summary

Independent checks completed successfully: clean npm installation, TypeScript, ESLint, 36 tests across four files, and production build. The main production chunk is approximately 1.12 MB minified; Vite reports a size advisory. The extended browser check also verified controlled failure and cancellation. One transient request error during an extended route transition recovered after reload; it did not recur in the subsequent failure/cancellation flow. No console warnings/errors were recorded.

The six report sections fit six A4 page boxes at the documented print settings. The source inventory dropped from 60 non-test files / 4,910 lines in the original to 46 files / 3,190 lines in the lite edition (about 35% fewer lines). A SHA-256 inventory check of all 83 original source/configuration/assets/documentation files found no changes, missing files, or additions. See preservation-check.json. Neither repository has been published.
