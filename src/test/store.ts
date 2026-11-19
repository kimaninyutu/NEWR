import { createAppStore, rootReducer, type RootState } from "@/utils/lib/store/create-store";

export type TestState = {
  auth?: Partial<RootState["auth"]>;
  business?: Partial<RootState["business"]>;
  network?: Partial<RootState["network"]>;
};

export function createTestStore(state: TestState = {}) {
  const defaults = rootReducer(undefined, { type: "@@test/init" });
  return createAppStore({
    preloadedState: {
      auth: { ...defaults.auth, ...state.auth },
      business: { ...defaults.business, ...state.business },
      network: { ...defaults.network, ...state.network },
    },
  });
}

let activeStore = createTestStore();
export const getTestStore = () => activeStore;
export function resetTestStore(state: TestState = {}) {
  activeStore = createTestStore(state);
  return activeStore;
}
