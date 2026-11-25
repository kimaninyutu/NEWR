import { getConfig } from "./config";

// Only a screen that shows No Connection and its recovery checks (the
// dashboard) can bring a held load back, so loads are held only while one is up.
let watchers = 0;
export const watchConnection = () => {
  watchers += 1;
  return () => {
    watchers -= 1;
  };
};
export const isConnectionWatched = () => watchers > 0;

/**
 * Checks whether the backend can be reached at all, using the API's `/health`
 * endpoint at the server root (no auth, CORS enabled). The request resolves on
 * any reply the app is allowed to read and only rejects when no reply came
 * back, which is the "no connection" case.
 *
 * It must be a normal CORS request: the API sends
 * `Cross-Origin-Resource-Policy: same-origin`, so the browser blocks a
 * `no-cors` request to it even when the server is up.
 */
export const healthUrl = () =>
  new URL("/health", getConfig().apiUrl || window.location.origin).href;

export const canReachServer = async (): Promise<boolean> => {
  if (!navigator.onLine) return false;
  try {
    await fetch(healthUrl(), {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return true;
  } catch {
    return false;
  }
};
