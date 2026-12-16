import type { Database } from "../../shared/domain/types";
import { isActive } from "../../shared/domain/rules";
import { generateResults } from "../services/results";

export const DURATION = 8000;

export function reconcile(db: Database, now = Date.now()) {
  for (const run of db.runs) {
    if (!isActive(run)) continue;
    const elapsed = Math.max(0, now - run.startedAt);
    run.progress = Math.min(100, Math.floor((elapsed / DURATION) * 100));
    run.status = elapsed < 700 ? "Queued" : "Running";
    if (elapsed >= DURATION) {
      run.status = run.fail ? "Failed" : "Completed";
      run.finishedAt = run.startedAt + DURATION;
      if (run.fail)
        run.errorMessage =
          "Controlled demonstration failure. Start another execution to try again.";
      else run.results = generateResults(run.configuration);
    }
  }
}
