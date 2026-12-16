import { useEffect, useState } from "react";
import { useRunsQuery } from "../api/api";
import { isActive } from "../../../shared/domain/rules";

// Re-enable polling when startRun invalidates this shared query. Terminal lists
// stop polling; subscribed dashboard, history, and results see the same cache.
export function useExecutions() {
  const [poll, setPoll] = useState(true);
  const query = useRunsQuery(undefined, {
    pollingInterval: poll ? 800 : 0,
    refetchOnMountOrArgChange: true,
  });
  useEffect(() => {
    if (query.data) setPoll(query.data.some(isActive));
  }, [query.data]);
  return query;
}
