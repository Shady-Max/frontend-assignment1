# Assignment 2 baseline

This is the straightforward baseline for the four assignment tasks. Optimization
has not started. The implementation is verified; React DevTools component-level
profiling remains a manual evidence step before the optimization phase.

## Task 1. Initial Performance Analysis

### Preservation and implementation

- Assignment 1 `main` remains at `029f505ed650c9760ee634b3b78319d33ffb168e`.
- Work is on the local `assignment-2` branch, with no commits or pushes.
- Before changes, the entire project was copied to
  `F:\Projects\FrontEnd\xaibench-lite-before-assignment-2-20261229-202054`,
  including `.git`, ignored local documents, dependencies, and build output.
- The original `F:\Projects\FrontEnd\xaibench` was not modified.
- Results retains its aggregate chart, aggregate table, filters, and comparison.
  A second table exposes sample records for execution A. Comparison B continues
  to affect the existing aggregate presentation; it does not double sample rows.
- Existing metric/model/method filters apply to the new table. Sorting supports
  sample number, score ascending, and score descending. Inspect selects a row and
  displays its score. Hidden rows do not remain highlighted or displayed in the
  details panel; changing execution resets the sample component.
- `GET /api/runs/:id/records` uses existing profile ownership and completion checks.
  Detailed records are generated from the run's saved configuration, not from the
  current editable experiment. They live in RTK Query's in-memory cache and are
  not persisted in LocalStorage or embedded in execution-list responses.
- The original seeded value sequence is shared by aggregate and sample generation.
  Resource order and generator behavior are unchanged. IDs combine model, method,
  metric, and sample number; sample numbers identify synthetic positions, not images.

### Create the reproducible dataset

No existing browser database needs to be cleared. On either the development or
production URL, select Alex Morgan and create an experiment in its existing project:

| Field                  | Value                                   |
| ---------------------- | --------------------------------------- |
| Name                   | Assignment 2 baseline — 2,000 records   |
| Description            | Fixed synthetic profiling dataset.      |
| Models, in this order  | ResNet-50, VGG-16                       |
| Dataset                | ImageNet demonstration subset           |
| Methods, in this order | Grad-CAM, Integrated Gradients          |
| Metrics, in this order | Deletion AUC, Insertion AUC, Infidelity |
| Sample count           | 500                                     |

Save, start a successful execution, and wait approximately eight seconds. Open its
Results, choose Deletion AUC, All models, All methods, and no comparison B. Verify
the count **2,000 records**. Other historical runs keep their original sample counts;
the extension does not silently enlarge or replace them.

The endpoint generates 6,000 records, of which 2,000 match the selected metric.
Filtering to one model gives 1,000 rows; one model and one method gives 500.
Preserve this configuration, generator version, and resource order in both versions.
Random run IDs and timestamps do not affect the generated record values or IDs.

For the exact ordered endpoint-record array used in the captured runs, SHA-256 of
`JSON.stringify(records)` is
`f56bf44a4ef08851ae8ea0d1cc7535f07ca7798f058c0527776218a4ef2396b8`.
Use the same generator/configuration for both versions and compare the actual arrays
or this fingerprint; do not use an entire database hash containing timestamps.

### Actual baseline measurements

Captured on 2026-12-29 against the production build, using Chrome 159.0.8154.113,
Windows 10.0.26300, Intel Core i7-12700H, 20 logical processors, approximately
31.7 GiB RAM, a 1440 × 900 viewport at device scale 1, light theme, and Alex Morgan.
The URL was `http://127.0.0.1:4176/`. No network or CPU throttling was applied.

The five interaction repetitions used an isolated headless Chrome context, reduced
motion, disabled HTTP cache, an installed service worker, and no active executions.
A full navigation to Dashboard preceded each Results-opening repetition, resetting
the in-memory RTK cache. Filter/sort/select then ran with cached records. Opening
therefore includes mock requests and their existing 180 ms latency; interactions
measure local work. No artificial delays or inefficient algorithms were introduced.

| Scenario        | Metric                                            | Baseline median |          Range | Runs |
| --------------- | ------------------------------------------------- | --------------: | -------------: | ---: |
| Initial loading | Browser first contentful paint                    |        132.0 ms | 116.0–236.0 ms |    5 |
| Open Results    | Click to 2,000 mounted rows and paint opportunity |        611.4 ms | 594.0–707.8 ms |    5 |
| Filter          | All models → ResNet-50; 2,000 → 1,000 rows        |        149.2 ms | 143.8–149.7 ms |    5 |
| Sort            | All 2,000 rows; sample order → score descending   |        338.0 ms | 337.4–344.8 ms |    5 |
| Select          | Inspect sample 1, ResNet-50, Grad-CAM             |        286.6 ms | 275.8–291.8 ms |    5 |

Interaction durations start at a captured click event and end after the expected
DOM state followed by two `requestAnimationFrame` callbacks. They are approximate
browser update timings, not React render/commit durations, INP, or direct proof of
unnecessary component renders. The initial loading metric is FCP, not table-ready
time; a loading placeholder can produce FCP before the dashboard is usable.
Raw navigation/resource observations are also saved, but automation-observed
dashboard-ready time includes protocol round trips and is not reported as a precise
application metric.

The initial sample-table state contained **2,000 mounted sample rows** and **14,303
elements across the document**. No browser page errors were observed. The captured
selection trace, viewed in Chrome Performance, shows approximately **212 ms
scripting** and **116 ms rendering** across the full **423 ms trace window**. That
window includes activity before/after the click measurement and must not be equated
with its 291.8 ms interaction duration. It confirms substantial browser work, while
React component attribution and unnecessary-render counts remain pending.

Lighthouse **12.8.2**, three production Dashboard navigation audits, Performance
category only, desktop form factor/1440 × 900 viewport, native desktop Chrome user
agent (`emulatedUserAgent: false`), provided/unthrottled environment, CPU multiplier
1, and storage reset disabled to preserve the session, fixture, and service worker:

| Loading metric           | Baseline median |              Range |
| ------------------------ | --------------: | -----------------: |
| Performance score        |          91/100 |              86–92 |
| First contentful paint   |        361.7 ms |     314.9–477.4 ms |
| Largest contentful paint |      1,244.0 ms | 1,098.2–1,245.0 ms |
| Total blocking time      |        199.8 ms |     195.1–273.7 ms |
| Speed index              |        904.0 ms |     784.0–939.0 ms |
| Cumulative layout shift  |         0.00945 |    0.00945–0.00945 |

All three reports completed without runtime errors or Lighthouse warnings. The
report screenshot is run 1 (score 92), not the median run. These are local desktop
lab measurements, not field data or default simulated-mobile Lighthouse results.
Lighthouse loading metrics must be compared with Lighthouse under the same
configuration, separately from the five browser interaction runs. The score range
also illustrates normal local measurement variability; preserve raw samples.

### Evidence files

All captures are under [evidence/baseline](evidence/baseline/):

- `browser-measurements.json`: all five samples, environment, dataset fingerprint,
  resource observations, DOM count, and browser errors.
- `baseline-build.json`: application source and production-asset fingerprints,
  base commit, and verification results for identifying this uncommitted baseline.
- `01-initial-loading.trace.json`, `02-open-2000-records.trace.json`,
  `03-filter.trace.json`, `03-sort.trace.json`, `04-select-record.trace.json`:
  actual Chrome Developer Tools Protocol traces, importable in Chrome Performance.
  Interaction traces contain `a2-*` user-timing markers.
- `01-dashboard.png`, `02-results-2000.png`, `03-sorted.png`, `04-selected.png`:
  application screenshots from the first measured repetition.
- `04-devtools-selection.jpg`: the actual selection trace imported into Chrome's
  Performance panel. The page above DevTools is a different, logged-out session;
  the imported trace's Main track identifies `/results` from the measured session.
- `lighthouse-1.json` through `lighthouse-3.json`, matching HTML reports, and
  `01-lighthouse-report.png`: actual Lighthouse loading evidence.

Raw captures are excluded from Prettier to preserve the exported evidence. There
are no fabricated profiler screenshots or inferred React component timings.

### Remaining manual React DevTools Profiler evidence

React DevTools Profiler was not available in the isolated measurement browser. It
has not been replaced with browser timings or screenshots of the Performance panel.
Before optimization, collect these recordings with React DevTools available:

1. Run `npm run dev` and open `http://127.0.0.1:5175/`. Create the same experiment
   there if needed: browser storage is separate for every port/origin.
2. Open React DevTools **Profiler**, enable **Record why each component rendered
   while profiling**, and keep that configuration for later optimized recordings.
   Use the development build for component evidence; ordinary production builds do
   not provide the same React profiling support. Keep Strict Mode enabled in both
   development versions and explain its development-only extra work.
3. From Dashboard, record opening Results for the completed 500-sample run. Stop,
   inspect the significant commit, and save its flamegraph/ranked screenshot and
   exported profiling data as `react-open-2000.png` and `react-open-2000.json`.
4. Record changing All models to ResNet-50 and back, then sorting scores descending.
   Save `react-filter-sort.png` and `react-filter-sort.json`. Note commit duration,
   commit count, and the components involved, without combining filter and sort
   into one claimed per-action duration.
5. With all 2,000 records present and sorting unchanged, select sample 1 ResNet-50
   Grad-CAM, then sample 2 of the same pair. Save `react-selection.png` and
   `react-selection.json`. Inspect `SampleRecordsContainer`, `SampleRecordsView`,
   the selected rows, and at least one unchanged `SampleRecordRow`. Record whether
   unchanged rows rendered and the displayed reason. Source inspection suggests
   this is avoidable work; do not call it confirmed until this recording exists.
6. Repeat individual interactions five times if reporting React timing medians.
   Save the numbers, React/DevTools versions, browser, viewport, build mode, and
   Strict Mode setting in `react-profiler-notes.md` beside the captures.

For additional browser evidence, open Chrome Performance and **Load trace** to
inspect the saved `.trace.json` files. For fresh production recordings use
`npm run build` then `npm run preview -- --port 4176 --strictPort`, establish the
same session/fixture, disable network cache, and use no CPU/network throttling.
Keep reduced motion enabled via the Rendering panel's media emulation if matching
the automated series. Record each action separately and keep the exported trace
as well as a screenshot. Do not compare these production timings with development
React timings as if they were the same metric.

## Task 2. Rendering Optimization

Intentionally not implemented in this phase: no new `React.memo`, `useMemo`,
`useCallback`, virtualization, debounce, or deferred rendering. The table mounts
every matching row and normally filters, sorts, maps, and renders on updates.
The existing Assignment 1 theme memoization and API cache behavior remain.

## Task 3. Loading Optimization

Intentionally not implemented: routes remain eager; no `React.lazy`, `Suspense`,
manual chunk configuration, or new application dependencies were added. The
existing mock-backend dynamic import remains.

Fresh production build sizes, excluding source maps:

| Asset                   | Uncompressed | Vite gzip estimate |
| ----------------------- | -----------: | -----------------: |
| Application JavaScript  |  1,121.73 kB |          340.38 kB |
| Mock backend JavaScript |    306.39 kB |          100.96 kB |
| CSS                     |      4.89 kB |            1.66 kB |

The build retains the chunk-size advisory. These are file sizes, not a claim about
compressed bytes actually transferred by Vite preview. Since startup awaits the
mock backend, its separate chunk is still part of application startup.

## Task 4. Experimental Evaluation

There are no optimized measurements or improvement percentages yet. Preserve this
baseline and its evidence before changing rendering/loading behavior. Later use
the same fixture, origin/setup, environment, tools, scenario, and timing definition;
record median and range, and calculate `(baseline - optimized) / baseline × 100`
for lower-is-better metrics. Lighthouse score differences are points, not latency
percentages. Retain unfavorable or inconclusive results.

Fresh implementation verification:

- TypeScript type checking: passed.
- ESLint: passed.
- Vitest: **45 tests passed across six files**, including the original 36 tests.
- Production build: passed with the existing category of large-chunk advisory.
- Prettier format check and `git diff --check`: passed. Application dependencies
  and lockfile are unchanged. Assignment 1 local document files match the backup.
- New coverage checks 2,000 mounted rows through RTK Query/MSW; deterministic IDs
  and values; exact mean/population-standard-deviation agreement at 12, 24, and
  500 samples; a historical aggregate value; saved-configuration behavior;
  ownership/completion checks; unchanged persistence; filtering, numeric sorting,
  selected details, hidden selection, empty state, and endpoint errors/retry UI.
- An additional comparison with the untouched backup generator found 120 aggregate
  records exactly identical across sample sizes 1, 12, 24, 100, and 500.

**Optimization gate:** baseline implementation, production browser timings,
Developer Tools traces/screenshots, and Lighthouse evidence are available. Complete
the manual React Profiler recordings and component attribution above before
starting optimization. Do not invent missing render counts or durations.

### Accepted React Profiler limitation

The user accepted the existing baseline evidence before optimization. The sorting recording repeatedly failed in React DevTools with 'Commit tree does not contain fiber'. Existing exports and screenshots are retained as captured; sorting React commit duration remains unavailable, not inferred from browser timings. No further retries are required. Opening, filtering, and selection exports remain available. Ranked component labels are not whole-commit durations.
