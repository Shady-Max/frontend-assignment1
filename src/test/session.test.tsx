import { act, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, expect, it, vi } from "vitest";
import { store } from "../app/store";
import { setUser } from "../features/auth/model/slice";
import { baseApi } from "../shared/api/baseApi";
import { AppRouter } from "../app/router";

// Deliberately retain stale session data even after logout to reproduce the
// startup query's cache. Other screens are isolated from this route-gate test.
vi.mock("../features/auth", async (original) => ({
  ...(await original<object>()),
  useSessionQuery: () => ({
    data: { id: "alex", name: "Alex Morgan" },
    isSuccess: true,
    isLoading: false,
  }),
}));

vi.mock("../features/auth/routes", () => ({
  LoginPage: () => <div>Demo sign-in selector</div>,
}));

vi.mock("../app/layouts/WorkspaceLayout", () => ({
  WorkspaceLayout: () => <div>Protected workspace</div>,
}));

afterEach(() => {
  store.dispatch(setUser(null));
  store.dispatch(baseApi.util.resetApiState());
});

it("restores the session once and stays signed out despite cached startup data", async () => {
  store.dispatch(setUser(null));
  render(
    <Provider store={store}>
      <AppRouter />
    </Provider>,
  );
  await waitFor(() =>
    expect(screen.getByText("Protected workspace")).toBeInTheDocument(),
  );
  act(() => {
    store.dispatch(setUser(null));
    store.dispatch(baseApi.util.resetApiState());
  });
  await waitFor(() =>
    expect(screen.getByText("Demo sign-in selector")).toBeInTheDocument(),
  );
  expect(store.getState().auth.user).toBeNull();
});
