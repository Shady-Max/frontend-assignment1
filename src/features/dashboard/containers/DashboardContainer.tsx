import { useProjectsQuery } from "../../projects";
import { useExperimentsQuery, useExecutions } from "../../experiments";
import { useAppSelector } from "../../../shared/hooks/store";
import { AsyncState } from "../../../shared/components/common";
import { DashboardView } from "../components/DashboardView";

export function DashboardContainer() {
  const projects = useProjectsQuery();
  const experiments = useExperimentsQuery();
  const runs = useExecutions();
  const user = useAppSelector((s) => s.auth.user)!;
  const loading = projects.isLoading || experiments.isLoading || runs.isLoading;
  const error = projects.error || experiments.error || runs.error;
  if (loading || error)
    return (
      <AsyncState
        loading={loading}
        error={error}
        retry={() => {
          projects.refetch();
          experiments.refetch();
          runs.refetch();
        }}
      />
    );
  return (
    <DashboardView
      name={user.name}
      projects={projects.data ?? []}
      experiments={experiments.data ?? []}
      runs={runs.data ?? []}
    />
  );
}
