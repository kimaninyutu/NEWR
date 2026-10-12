import { createPersistedStore } from "./create-store";
export { createAppStore } from "./create-store";
export type { RootState, AppStore, AppDispatch } from "./create-store";

export const store = createPersistedStore();
export const getStoreState = () => store.getState();
export default store;
