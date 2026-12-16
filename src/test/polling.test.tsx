import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Run } from "../shared/domain/types";
import { useExecutions } from "../features/experiments/hooks/useExecutions";
import { createSeed } from "../mocks/data/seed";

const mock = vi.hoisted(() => ({ data: [] as Run[], query: vi.fn() }));

vi.mock("../features/experiments/api/api", () => ({
  useRunsQuery: (...args: unknown[]) => {
    mock.query(...args);
    return { data: mock.data };
  },
}));

it("polls active executions and stops on terminal status", () => {
  mock.data = createSeed().runs;
  const { rerender } = renderHook(() => useExecutions());
  expect(mock.query).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ pollingInterval: 0 }),
  );
  mock.data = [{ ...mock.data[0], status: "Queued" }];
  rerender();
  expect(mock.query).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ pollingInterval: 800 }),
  );
  mock.data = [{ ...mock.data[0], status: "Completed" }];
  rerender();
  expect(mock.query).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ pollingInterval: 0 }),
  );
});
