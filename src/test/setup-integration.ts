import "./setup-unit";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { server } from "./mocks/server";
import { resetTestStore } from "./store";

// Bind existing service imports to the same fresh store as the rendered Provider.
// Reducers, services, Axios and interceptors remain real.
vi.mock("@/utils/lib/store/store", async () => {
  const { getTestStore } = await import("./store");
  const { createAppStore } = await import("@/utils/lib/store/create-store");
  return {
    get store() { return getTestStore(); },
    get default() { return getTestStore(); },
    getStoreState: () => getTestStore().getState(),
    createAppStore,
  };
});

beforeEach(() => resetTestStore());

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
