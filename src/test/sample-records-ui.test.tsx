import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { setupServer } from "msw/node";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { handlers } from "../mocks/handlers";
import { store } from "../app/store";
import { setUser } from "../features/auth";
import { baseApi } from "../shared/api/baseApi";
import { SampleRecordsContainer } from "../features/results/containers/SampleRecordsContainer";
import { createSeed } from "../mocks/data/seed";
import { resources } from "../mocks/data/resources";
import { DB_KEY } from "../mocks/repositories/database";
import { generateResults } from "../mocks/services/results";

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  localStorage.clear();
  store.dispatch(baseApi.util.resetApiState());
  store.dispatch(setUser({ id: "alex", name: "Alex Morgan" }));
});
afterEach(() => {
  store.dispatch(baseApi.util.resetApiState());
  store.dispatch(setUser(null));
  server.resetHandlers();
});

function prepare(sampleLimit: number) {
  const db = createSeed(0);
  db.session = "alex";
  db.runs[0].configuration.sampleLimit = sampleLimit;
  db.runs[0].results = generateResults(db.runs[0].configuration);
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  return {
    runId: db.runs[0].id,
    metric: "deletion",
    model: "all",
    method: "all",
    resources,
  };
}

it("virtualizes 2,000 records and reaches the last record through scrolling", async () => {
  const props = prepare(500);
  const { container } = render(
    <Provider store={store}>
      <SampleRecordsContainer {...props} />
    </Provider>,
  );
  await waitFor(
    () =>
      expect(container.querySelectorAll("tr[data-record-id]")).toHaveLength(14),
    { timeout: 15000 },
  );
  expect(screen.getByTestId("sample-record-count")).toHaveTextContent(
    "2,000 records · Deletion AUC",
  );
  const table = screen.getByRole("table", { name: "Sample-level results" });
  expect(table).toHaveAttribute("aria-rowcount", "2001");
  fireEvent.scroll(screen.getByLabelText("Scrollable sample records"), {
    target: { scrollTop: 148000 },
  });
  const last = screen.getByRole("button", {
    name: "Select sample 500, VGG-16, Integrated Gradients",
  });
  await userEvent.click(last);
  expect(screen.getByLabelText("Selected sample details")).toHaveTextContent(
    /Sample 500.*VGG-16.*Integrated Gradients/,
  );
  expect(container.querySelectorAll("tr[data-record-id]")).toHaveLength(14);
  expect(JSON.parse(localStorage.getItem(DB_KEY)!).runs[0]).not.toHaveProperty(
    "records",
  );
}, 20000);

it("filters, sorts numerically, selects details, and clears hidden selection", async () => {
  const props = prepare(3);
  const view = (model: string, metric = "deletion") => (
    <Provider store={store}>
      <SampleRecordsContainer {...props} model={model} metric={metric} />
    </Provider>
  );
  const { rerender } = render(view("all"));
  await screen.findByRole("table", { name: "Sample-level results" });
  expect(screen.getByTestId("sample-record-count")).toHaveTextContent(
    "12 records",
  );
  await userEvent.click(
    screen.getByRole("combobox", { name: "Sort sample records" }),
  );
  await userEvent.click(
    screen.getByRole("option", { name: "Score: high to low" }),
  );
  const table = screen.getByRole("table", { name: "Sample-level results" });
  const displayedScores = within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => Number(within(row).getAllByRole("cell")[3].textContent));
  expect(displayedScores).toEqual([...displayedScores].sort((a, b) => b - a));
  const selected = screen.getByRole("button", {
    name: "Select sample 1, ResNet-50, Grad-CAM",
  });
  await userEvent.click(selected);
  expect(selected).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("Selected sample details")).toHaveTextContent(
    "Sample 1 · ResNet-50 · Grad-CAM",
  );
  rerender(view("vgg"));
  expect(screen.getByTestId("sample-record-count")).toHaveTextContent(
    "6 records",
  );
  expect(screen.getByLabelText("Selected sample details")).toHaveTextContent(
    "Select a visible record",
  );
  rerender(view("missing"));
  expect(
    screen.getByText("No sample records match these filters."),
  ).toBeInTheDocument();
  rerender(view("all", "insertion"));
  expect(screen.getByTestId("sample-record-count")).toHaveTextContent(
    "12 records · Insertion AUC",
  );
});

it("reports endpoint failures with a retry action", async () => {
  const props = prepare(3);
  render(
    <Provider store={store}>
      <SampleRecordsContainer {...props} runId="missing" />
    </Provider>,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Execution not found",
  );
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});
