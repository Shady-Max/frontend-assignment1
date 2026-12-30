# Assignment 2 optimization and comparison

## Task 1. Initial Performance Analysis

The complete baseline was copied before implementation to
`F:\Projects\FrontEnd\xaibench-lite-assignment-2-baseline-20261230-161850`.
It includes Git metadata, dependencies, source, build, documentation, and profiling
exports/screenshots. Baseline evidence in the working project matches that copy
byte for byte. Assignment 1 `main` remains unchanged. No commits, tags, or pushes
were created. The separate original `xaibench` project was not changed.

The user accepted the baseline evidence, including the React DevTools sorting
limitation. Its repeated "Commit tree does not contain fiber" failure prevented
reliable sorting-commit inspection. Existing exports and screenshots are retained;
no React sorting duration is claimed and no further baseline retries were made.
The baseline browser sorting measurement remains a separate browser measurement.

## Task 2. Rendering Optimization

- `useMemo` caches the resource-name map and filtered, sorted, labelled sample rows.
  Selection changes therefore preserve row objects instead of rebuilding them.
- `useCallback` stabilizes the row-selection callback.
- `memo` wraps `SampleRecordRow` and `SampleRecordsView`, allowing unchanged row
  props to skip parent-driven rendering. No custom comparison function is needed.
- The existing MUI table now uses fixed-height virtualization: 74 px rows, 14 mounted
  sample rows including overscan, and hidden native table spacer rows representing
  the rest. All 2,000 records remain filtered/sorted in memory. The viewport remains
  520 px with its sticky header, ordinary Inspect buttons, and horizontal overflow.
  Filtering/sorting remounts the small window at the top; selected details still
  derive from the full filtered dataset. Scrolling does not discard selection.
- Table semantics, total row count, and a focusable scroll container are retained.
  Browser find and tab traversal only see currently mounted records, a normal
  virtualization limitation. Fixed row height assumes single-line cells; future
  multiline content would require revisiting the window calculations.

No new dependencies or unrelated refactoring were required. The generator, dataset,
API behavior, persistence, aggregate chart/table, and execution comparison remain
unchanged. The sample table continues to show execution A, with existing filters.

## Task 3. Loading Optimization

Login, Dashboard, Projects, Experiments/Execution, and Results are declared with
module-level `React.lazy`. `Suspense` supplies the existing loading indicator;
the workspace Outlet has its own boundary so navigation retains the shell.
Feature public exports and RTK Query endpoint architecture are preserved.

| Production asset                     |          Baseline | Optimized |
| ------------------------------------ | ----------------: | --------: |
| Main entry JavaScript, uncompressed  |       1,121.73 kB | 596.08 kB |
| Main entry JavaScript, gzip estimate |         340.38 kB | 194.28 kB |
| Mock backend, uncompressed           |         306.39 kB | 306.39 kB |
| Deferred Results chunk, uncompressed | Included in entry |  74.69 kB |
| Shared chart chunk, uncompressed     | Included in entry | 336.02 kB |

Entry size fell approximately 46.9%; this is not the reduction in all startup bytes.
Dashboard still requires chart code, and startup still awaits the mock backend.
Splitting defers code rather than eliminating it; total generated code and request
count can grow slightly. The >500 kB advisory remains for the main entry.

## Task 4. Experimental Evaluation

Captured 2026-12-30 with the baseline's Chrome 159.0.8154.113, machine, production
preview at port 4176, 1440 × 900 viewport, light theme, reduced motion, no CPU/network
throttling, installed service worker, Alex Morgan, and identical fixture.
The ordered sample-record SHA-256 fingerprint matches the baseline exactly.

Five browser repetitions used disabled HTTP cache, a fresh Dashboard navigation
before opening Results, and cached records for later interactions. Click timing
still ends at the required DOM update plus two animation-frame callbacks. The
opening completion check now requires the 2,000-record count and 14 mounted rows;
filter completion uses the 1,000-record count. The target selection record is
scrolled into the virtual window before timing, just as it was scrolled into view
in the baseline. These are functionally equivalent visible-state checks; the
optimized version is not expected to mount all records.

| Browser scenario                     | Baseline median | Optimized median | Optimized range | Improvement |
| ------------------------------------ | --------------: | ---------------: | --------------: | ----------: |
| First contentful paint               |        132.0 ms |          92.0 ms |   92.0–100.0 ms |       30.3% |
| Open Results                         |        611.4 ms |         341.2 ms |  308.1–389.3 ms |       44.2% |
| Filter to ResNet-50                  |        149.2 ms |          25.1 ms |    22.4–30.2 ms |       83.2% |
| Score descending                     |        338.0 ms |          26.5 ms |    21.7–27.9 ms |       92.2% |
| Select sample 1, ResNet-50, Grad-CAM |        286.6 ms |          19.5 ms |    18.5–26.6 ms |       93.2% |

Mounted sample rows fell from 2,000 to 14; document elements at the captured point
fell from 14,303 to 410. All six thousand generated records remain available in
memory; virtualization does not remove the dataset or its API payload.

Three Lighthouse **12.8.2** Performance-only Dashboard audits reused the baseline
profile and settings: native desktop user agent, desktop viewport, provided/no
throttling, CPU multiplier 1, storage reset disabled. No runtime errors or warnings
were reported. Scores are points, not percentages.

| Lighthouse metric | Baseline median | Optimized median | Optimized range | Improvement |
| ----------------- | --------------: | ---------------: | --------------: | ----------: |
| Performance score |              91 |               99 |           99–99 |   +8 points |
| FCP               |        361.7 ms |         153.8 ms |  127.4–175.5 ms |       57.5% |
| LCP               |      1,244.0 ms |         937.1 ms |  910.6–942.1 ms |       24.7% |
| TBT               |        199.8 ms |          30.1 ms |    29.8–38.8 ms |       84.9% |
| Speed index       |          904 ms |           597 ms |      568–609 ms |       34.0% |

These small local series were collected on different days and retain ordinary
system variability. FCP can reflect a loading placeholder rather than usable
content. Browser update times, Lighthouse timings, and development React render
durations are distinct measurements. Improvements describe the combined changes;
without separate ablation runs they cannot establish each technique's exact share.
The much smaller mounted DOM explains why virtualization is the likely largest
interaction benefit; memoization additionally avoids rebuilding and rendering
unchanged rows during selection. Lazy loading primarily changes loading behavior.

Trade-offs are a small amount of window/scroll code, retained memoized arrays/maps,
fixed row sizing, and asynchronous first-navigation loading states. No claims about
precise memory savings or optimized React commit times are made without recordings.

### Evidence and verification

`evidence/baseline` is preserved. `evidence/optimized` contains all five browser
samples, traces, application screenshots, three Lighthouse JSON/HTML reports, and
a Lighthouse screenshot. The browser series reported no page errors. The source
and asset fingerprints identify the uncommitted implementation used for collection.

Type checking, linting, the production build, and all **45 tests across six files**
pass. The virtualization test checks 2,000 available records, a 14-row window,
scrolling to the last record, and selecting its details. Existing numerical,
filtering/sorting, API, profile, persistence, and execution regression tests remain.

### Collect optimized React Profiler evidence

User-supplied optimized exports and Ranked screenshots were received on 2026-12-30
and preserved in `evidence/optimized`. The opening export has 21 commits; its
largest commit is 143.2 ms, versus 1,034.3 ms in the baseline opening recording.
These are individual development-build observations, not repeated-run medians.
The filtering export has 49 commits and a maximum duration of 57.0 ms.
The selection export confirms two `SampleRecordsContainer` updates: commit 7
took 15.6 ms and rendered one sample row; commit 13 took 22.1 ms and rendered two.
The baseline selection updates took 993.5 and 854.5 ms and each rendered 2,000
sample rows. In the optimized selection commits, no recorded sample-row update
had unchanged selection state. This supports the intended memoization behavior.

The optimized sorting export contains 13 commits (maximum 9.8 ms), but no recorded
`SampleRecordsContainer` update. Its screenshot shows select/menu components.
Consequently it is retained as supplied but is not treated as a valid measurement
of sorting the dataset. No repeat recording is required; the existing browser
sorting comparison remains separately valid. Screenshot Ranked labels are
component timings, not whole-commit durations. The collection instructions below
remain as a reproducibility reference; existing accepted captures are preserved.

1. Open the development application at `http://127.0.0.1:5175/` with the installed
   React DevTools. Use the same completed 500-sample fixture, all models/methods,
   Deletion AUC, light theme, and no active runs. Keep Strict Mode enabled as in the
   baseline. Enable **Record why each component rendered while profiling**.
2. Record Dashboard → Results, waiting for **2,000 records**, then stop and export
   `react-opening.json`. Save a Flamegraph screenshot showing the relevant commit
   duration. Only the viewport rows should mount.
3. Record model filtering and restore All models; export `react-filtering.json`.
   For sorting, set Sample number before recording, then select Score: high to low,
   wait for reordering, and export immediately. Save `react-sorting.json` if usable.
   If the DevTools error recurs, preserve the export/error screenshot and stop;
   do not repeatedly retry or substitute browser timings for React timings.
4. Return to Sample number before selection recording so samples 1 and 2 are both
   mounted. Record Inspect on sample 1 ResNet-50 Grad-CAM, then sample 2 of the same
   pair. Export `react-selection.json`. Inspect the commits and an unchanged
   `SampleRecordRow`; capture duration and whether it rendered. Memoized unchanged
   rows are expected to skip parent-driven updates, but report actual findings.
5. Save exports/screenshots under **`evidence/optimized`**, never over the baseline.
   Record build mode, DevTools version, viewport and action beside the screenshot.
   Match baseline scenarios and report individual commits; do not call a component's
   Ranked-view time the total commit duration. No optimized React recordings have
   been claimed in the automated results above.
