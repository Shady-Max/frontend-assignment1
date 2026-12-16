import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { AppProviders } from "./app/providers/AppProviders";
import { AppRouter } from "./app/router";
import "./styles.css";

async function start() {
  const { worker } = await import("./mocks/browser");
  await worker.start({ onUnhandledRequest: "bypass", quiet: true });
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <Provider store={store}>
        <AppProviders>
          <AppRouter />
        </AppProviders>
      </Provider>
    </React.StrictMode>,
  );
}

start().catch((e) => {
  document.getElementById("root")!.textContent =
    `Unable to start the mock API: ${e.message}. Use localhost with service workers enabled.`;
});
