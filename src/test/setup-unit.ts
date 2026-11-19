import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { resetTestStore } from "./store";

// Components and services share one fresh, non-persisted store in both projects.
vi.mock("@/utils/lib/store/store", async () => {
  const { getTestStore } = await import("./store");
  const { createAppStore } = await import("@/utils/lib/store/create-store");
  return {
    get store() { return getTestStore(); },
    get default() { return getTestStore(); },
    getStoreState: () => getTestStore().getState(),
    // The test store isn't persisted, so there is nothing to flush.
    persistor: { flush: () => Promise.resolve() },
    createAppStore,
  };
});

beforeEach(() => resetTestStore());

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.useRealTimers();
});
