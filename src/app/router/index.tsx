import { useEffect, useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Button } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../shared/hooks/store";
import { setUser, useSessionQuery } from "../../features/auth";
import { LoginPage } from "../../features/auth/routes";
import { DashboardContainer } from "../../features/dashboard";
import { ProjectsPage } from "../../features/projects/routes";
import {
  ExperimentsContainer,
  ExecutionPage,
} from "../../features/experiments/routes";
import { ResultsContainer } from "../../features/results";
import { WorkspaceLayout } from "../layouts/WorkspaceLayout";
import { AsyncState, Empty } from "../../shared/components/common";

export function AppRouter() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const [restored, setRestored] = useState(!!user);
  const q = useSessionQuery(undefined, { skip: restored || !!user });
  useEffect(() => {
    if (!restored && q.isSuccess) {
      setRestored(true);
      dispatch(setUser(q.data ?? null));
    }
  }, [q.data, q.isSuccess, restored, dispatch]);
  if (!restored && !user)
    return (
      <AsyncState loading={q.isLoading} error={q.error} retry={q.refetch} />
    );
  return (
    <BrowserRouter>
      {user ? (
        <Routes>
          <Route element={<WorkspaceLayout />}>
            <Route index element={<DashboardContainer />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:projectId" element={<ProjectsPage />} />
            <Route path="experiments" element={<ExperimentsContainer />} />
            <Route
              path="experiments/:experimentId"
              element={<ExecutionPage />}
            />
            <Route path="results" element={<ResultsContainer />} />
            <Route
              path="*"
              element={
                <Empty
                  message="Page not found."
                  action={
                    <Button component={Link} to="/">
                      Back to dashboard
                    </Button>
                  }
                />
              }
            />
          </Route>
        </Routes>
      ) : (
        <LoginPage />
      )}
    </BrowserRouter>
  );
}
