import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, type InitialEntry } from "react-router";
import { ToastProvider } from "@/utils/context/ToastContext";
import { ModalProvider } from "@/utils/context/ModalContext";
import { getTestStore, resetTestStore, type TestState } from "./store";

type Options = Omit<RenderOptions, "wrapper"> & {
  preloadedState?: TestState;
  /** Paths, or locations with router state (e.g. which tab to open). */
  initialEntries?: InitialEntry[];
};

export function renderWithProviders(
  ui: ReactElement,
  { preloadedState, initialEntries = ["/"], ...options }: Options = {},
) {
  // Reuse the per-test store unless the caller explicitly supplies initial state.
  const store = preloadedState ? resetTestStore(preloadedState) : getTestStore();
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          <ToastProvider><ModalProvider>{children}</ModalProvider></ToastProvider>
        </MemoryRouter>
      </Provider>
    );
  }
  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    store,
    user: userEvent.setup(),
  };
}
