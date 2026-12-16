import { useSearchParams } from "react-router-dom";
import { useProjectsQuery } from "../api/api";

export function useProjectScope() {
  const [params, setParams] = useSearchParams();
  const projects = useProjectsQuery();
  const active = params.get("project") ?? projects.data?.[0]?.id ?? "";
  return {
    projects,
    projectId: active,
    project: projects.data?.find((p) => p.id === active),
    setProjectId: (id: string) => setParams({ project: id }),
  };
}
