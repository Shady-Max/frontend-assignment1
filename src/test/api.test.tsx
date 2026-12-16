import {
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  expect,
  it,
  vi,
} from "vitest";
import { setupServer } from "msw/node";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { handlers } from "../mocks/handlers";
import { store } from "../app/store";
import { authApi } from "../features/auth/api/api";
import { setUser } from "../features/auth";
import { baseApi } from "../shared/api/baseApi";
import { projectsApi } from "../features/projects/api/api";
import { experimentsApi } from "../features/experiments/api/api";
import { resultsApi } from "../features/results/api/api";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { ExperimentForm } from "../features/experiments/components/ExperimentForm";
import { AsyncState } from "../shared/components/common";
import { resources } from "../mocks/data/resources";
import { createSeed } from "../mocks/data/seed";

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterAll(() => server.close());

beforeEach(() => {
  localStorage.clear();
  store.dispatch(baseApi.util.resetApiState());
  store.dispatch(setUser(null));
});

afterEach(() => {
  store.dispatch(baseApi.util.resetApiState());
  server.resetHandlers();
});

it("selects a profile through the actual form, RTK Query, and MSW", async () => {
  render(
    <Provider store={store}>
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    </Provider>,
  );
  await userEvent.click(
    await screen.findByRole("button", { name: "Alex Morgan" }),
  );
  await waitFor(() => expect(store.getState().auth.user?.id).toBe("alex"));
  expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
});

it("shows configuration validation, combination counts, and retry", async () => {
  const db = createSeed();
  render(
    <>
      <ExperimentForm
        value={{ ...db.experiments[0], sampleLimit: 0 }}
        onChange={() => {}}
        resources={resources}
      />
      <AsyncState
        error={{ data: { message: "Controlled API failure" } }}
        retry={() => {}}
      />
    </>,
  );
  expect(screen.getByText(/12 model × method × metric/)).toBeInTheDocument();
  expect(screen.getByText(/Sample count must/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
});

it("invalidates shared feature caches and isolates the next profile", async () => {
  const user = await store
    .dispatch(authApi.endpoints.selectProfile.initiate("alex"))
    .unwrap();
  store.dispatch(setUser(user));
  const projectSubscription = store.dispatch(
    projectsApi.endpoints.projects.initiate(),
  );
  await projectSubscription.unwrap();
  const experimentSubscription = store.dispatch(
    experimentsApi.endpoints.experiments.initiate(),
  );
  await experimentSubscription.unwrap();
  const runSubscription = store.dispatch(
    experimentsApi.endpoints.runs.initiate(),
  );
  await runSubscription.unwrap();
  const project = await store
    .dispatch(
      projectsApi.endpoints.saveProject.initiate({ name: "Integration study" }),
    )
    .unwrap();
  await waitFor(() =>
    expect(
      projectsApi.endpoints.projects
        .select()(store.getState())
        .data?.some((p) => p.id === project.id),
    ).toBe(true),
  );
  const experiment = await store
    .dispatch(
      experimentsApi.endpoints.saveExperiment.initiate({
        ...createSeed().experiments[0],
        id: undefined,
        projectId: project.id,
        name: "Integration experiment",
      }),
    )
    .unwrap();
  await waitFor(() =>
    expect(
      experimentsApi.endpoints.experiments
        .select()(store.getState())
        .data?.some((e) => e.id === experiment.id),
    ).toBe(true),
  );
  const run = await store
    .dispatch(
      experimentsApi.endpoints.startRun.initiate({
        experimentId: experiment.id,
        fail: false,
      }),
    )
    .unwrap();
  await waitFor(() =>
    expect(
      experimentsApi.endpoints.runs
        .select()(store.getState())
        .data?.find((r) => r.id === run.id)?.status,
    ).toBe("Queued"),
  );
  const now = Date.now();
  const clock = vi.spyOn(Date, "now").mockReturnValue(now + 9000);
  await runSubscription.refetch().unwrap();
  expect(
    experimentsApi.endpoints.runs
      .select()(store.getState())
      .data?.find((r) => r.id === run.id)?.status,
  ).toBe("Completed");
  const generated = await store
    .dispatch(resultsApi.endpoints.results.initiate(run.id))
    .unwrap();
  expect(generated.aggregates).toHaveLength(12);
  clock.mockRestore();
  const profile = await store
    .dispatch(authApi.endpoints.selectProfile.initiate("jordan"))
    .unwrap();
  store.dispatch(baseApi.util.resetApiState());
  store.dispatch(setUser(profile));
  expect(store.getState().api.queries).toEqual({});
  const projects = await store
    .dispatch(projectsApi.endpoints.projects.initiate())
    .unwrap();
  expect(projects.every((p) => p.profileId === "jordan")).toBe(true);
  const completed = await store
    .dispatch(experimentsApi.endpoints.runs.initiate())
    .unwrap();
  const result = await store
    .dispatch(resultsApi.endpoints.results.initiate(completed[0].id))
    .unwrap();
  expect(result.synthetic).toBe(true);
  projectSubscription.unsubscribe();
  experimentSubscription.unsubscribe();
  runSubscription.unsubscribe();
});

it("returns controlled REST errors that can be retried", async () => {
  const response = await fetch(`${window.location.origin}/api/profiles`, {
    headers: { "x-demo-error": "true" },
  });
  expect(response.status).toBe(503);
  expect((await fetch(`${window.location.origin}/api/profiles`)).ok).toBe(true);
});
