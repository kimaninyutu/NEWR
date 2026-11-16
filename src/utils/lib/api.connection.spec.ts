import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";

// The store persists through localStorage, which Node doesn't provide.
vi.hoisted(() => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => void memory.set(key, value),
      removeItem: (key: string) => void memory.delete(key),
    },
  });
});

vi.mock("./connection", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./connection")>()),
  canReachServer: vi.fn(),
}));

import { axiosInstance, apiService } from "./api";
import { canReachServer, watchConnection } from "./connection";
import { store } from "./store/store";
import {
  connectionRestored,
  resetConnection,
} from "./store/network-store/networkSlice";

const reachable = vi.mocked(canReachServer);
const flushPromises = () => new Promise((resolve) => setTimeout(resolve));
const isOffline = () => store.getState().network.isOffline;

// Stands in for the network: each request either gets no reply (the browser's
// "Network Error") or a 200 with { ok: true }.
let online = false;
const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => {
  if (!online) {
    throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config, {});
  }
  return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
});

describe("No connection handling", () => {
  let stopWatching: (() => void) | null = null;
  const watch = () => {
    stopWatching = watchConnection();
  };

  beforeEach(() => {
    online = false;
    adapter.mockClear();
    reachable.mockReset();
    axiosInstance.defaults.adapter = adapter;
  });

  afterEach(async () => {
    stopWatching?.();
    stopWatching = null;
    // Releases anything still held, as leaving the dashboard does.
    store.dispatch(resetConnection());
    await flushPromises();
  });

  it("holds a page load while offline and replays it once the connection is back", async () => {
    reachable.mockResolvedValue(false);
    watch();
    const load = apiService.get("/wallets");
    const settled = vi.fn();
    load.then(settled, settled);

    await flushPromises();
    expect(isOffline()).toBe(true);
    expect(settled).not.toHaveBeenCalled();

    online = true;
    store.dispatch(connectionRestored());
    await expect(load).resolves.toMatchObject({ data: { ok: true } });
    expect(adapter).toHaveBeenCalledTimes(2);
    expect(isOffline()).toBe(false);
  });

  it("releases a held load as failed when the user moves to another page", async () => {
    reachable.mockResolvedValue(false);
    watch();
    const load = apiService.get("/wallets");
    await flushPromises();

    store.dispatch(resetConnection());
    await expect(load).rejects.toMatchObject({ code: AxiosError.ERR_NETWORK });
  });

  it("does not show No Connection when the server is reachable", async () => {
    reachable.mockResolvedValue(true);
    watch();

    await expect(apiService.get("/wallets")).rejects.toBeInstanceOf(AxiosError);
    expect(isOffline()).toBe(false);
  });

  it("fails a save straight away instead of holding it", async () => {
    watch();

    await expect(apiService.post("/transfers", {})).rejects.toBeInstanceOf(AxiosError);
    expect(reachable).not.toHaveBeenCalled();
    expect(isOffline()).toBe(false);
  });

  it("fails a load outside the dashboard straight away, without a reachability check", async () => {
    reachable.mockResolvedValue(false);

    await expect(apiService.get("/profile")).rejects.toBeInstanceOf(AxiosError);
    expect(reachable).not.toHaveBeenCalled();
    expect(isOffline()).toBe(false);
  });

  it("fails a background poll instead of holding it, but still shows No Connection", async () => {
    reachable.mockResolvedValue(false);
    watch();

    await expect(
      apiService.get("/verification", { holdWhenOffline: false }),
    ).rejects.toBeInstanceOf(AxiosError);
    expect(isOffline()).toBe(true);
  });

  it("replays identical loads held at the same time as one request", async () => {
    reachable.mockResolvedValue(false);
    watch();
    const loads = [1, 2, 3].map(() => apiService.get("/wallets"));
    const other = apiService.get("/wallets", { params: { page: 2 } });
    await flushPromises();
    expect(adapter).toHaveBeenCalledTimes(4);

    online = true;
    store.dispatch(connectionRestored());
    await Promise.all([...loads, other]);
    // One replay for the three identical loads, one for the other page.
    expect(adapter).toHaveBeenCalledTimes(6);
  });

  it("skips the reachability check for loads that fail while No Connection is up", async () => {
    reachable.mockResolvedValue(false);
    watch();
    void apiService.get("/wallets").catch(() => {});
    await flushPromises();
    expect(reachable).toHaveBeenCalledTimes(1);

    void apiService.get("/cards").catch(() => {});
    await flushPromises();
    expect(reachable).toHaveBeenCalledTimes(1);
  });
});
