import axios from "axios";
import { getConfig } from "./config";
import { getStoreState, persistor, store } from "./store/store";
import { clearAuthUser, setSessionTokens } from "./store/auth-store/authSlice";
import { clearBusinessData } from "./store/business-store/businessSlice";

export const LAST_ACTIVITY_KEY = "rolla_business_last_activity_at";
export const SESSION_ENDED_KEY = "rolla_business_session_ended_at";

export const DEFAULT_IDLE_TIMEOUT_SECONDS = 900;
export const IDLE_WARNING_SECONDS = 60;
export const TICK_INTERVAL_MS = 15_000;
const REFRESH_AHEAD_MS = 5 * 60_000;

export type SessionEndReason = "idle" | "expired" | "logout";

interface RefreshResponse {
  data: {
    token: string;
    refresh_token: string;
    refresh_token_expires_at: string;
    idle_timeout_seconds: number;
  };
}

export const markActivity = () => {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  } catch {
    // storage unavailable: idle tracking degrades to the server-side timeout
  }
};

/** Last recorded activity (ms). Starts the clock now if nothing was recorded. */
export const getLastActivityAt = (): number => {
  try {
    const stored = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
    if (stored > 0) return stored;
  } catch {
    // fall through
  }
  const now = Date.now();
  markActivity();
  return now;
};

export const getIdleTimeoutMs = (): number =>
  (getStoreState().auth.idleTimeoutSeconds || DEFAULT_IDLE_TIMEOUT_SECONDS) *
  1000;

export const isIdle = (): boolean =>
  Date.now() - getLastActivityAt() >= getIdleTimeoutMs();

/** JWT `exp` in ms, or null when the token can't be decoded. */
export const getTokenExpiryMs = (token: string | null): number | null => {
  try {
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = JSON.parse(json).exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

export const accessTokenNeedsRefresh = (): boolean => {
  const exp = getTokenExpiryMs(getStoreState().auth.token);
  return exp !== null && exp - Date.now() < REFRESH_AHEAD_MS;
};

const redirect = (url: string) => {
  // let redux-persist flush the cleared state before the page reloads
  const go = () => window.location.replace(url);
  persistor.flush().then(go, go);
};

export const redirectForReason = (reason: SessionEndReason) => {
  if (reason === "logout") return redirect("/auth/login");
  if (window.location.pathname.startsWith("/auth/")) return;
  redirect(
    reason === "idle"
      ? "/auth/session-expired?reason=idle"
      : "/auth/session-expired",
  );
};

export const clearLocalSession = () => {
  store.dispatch(clearAuthUser());
  store.dispatch(clearBusinessData());
};

/** Tells the other tabs the session is over and resets the activity clock. */
export const broadcastSessionEnded = (reason: SessionEndReason) => {
  try {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    localStorage.setItem(
      SESSION_ENDED_KEY,
      JSON.stringify({ reason, at: Date.now() }),
    );
  } catch {
    // ignore
  }
};

export const parseSessionEnded = (value: string | null): SessionEndReason => {
  try {
    const reason = JSON.parse(value ?? "").reason;
    if (reason === "idle" || reason === "logout") return reason;
  } catch {
    // fall through
  }
  return "expired";
};

/** Clears the session in this tab, notifies other tabs and shows the matching screen. */
export const expireSession = (reason: Exclude<SessionEndReason, "logout">) => {
  clearLocalSession();
  broadcastSessionEnded(reason);
  redirectForReason(reason);
};

/** Inactivity timeout: revoke only this web session (not account-wide), then expire locally. */
export const signOutForInactivity = () => {
  const refreshToken = getStoreState().auth.refreshToken;
  if (refreshToken) {
    axios
      .post(`${getConfig().apiUrl}/auth/refresh/revoke`, {
        refresh_token: refreshToken,
      })
      .catch(() => undefined);
  }
  expireSession("idle");
};

export type RefreshOutcome = "ok" | "rejected" | "failed";

let inFlight: Promise<RefreshOutcome> | null = null;

/**
 * Exchanges the refresh token for a new access token. Single-flight per tab.
 * "rejected" (401/403) has already expired the session; "failed" (network/5xx)
 * leaves it intact so the next tick can retry.
 */
export const refreshAccessToken = (): Promise<RefreshOutcome> => {
  if (inFlight) return inFlight;

  const sentToken = getStoreState().auth.refreshToken;
  if (!sentToken) return Promise.resolve("rejected");

  inFlight = axios
    .post<RefreshResponse>(
      `${getConfig().apiUrl}/auth/refresh`,
      { refresh_token: sentToken },
      { timeout: 15_000 },
    )
    .then((res): RefreshOutcome => {
      // ignore the result if the user signed out while it was in flight
      if (getStoreState().auth.refreshToken !== sentToken) return "rejected";
      const { token, refresh_token, idle_timeout_seconds } = res.data.data;
      store.dispatch(
        setSessionTokens({
          token,
          refreshToken: refresh_token,
          idleTimeoutSeconds: idle_timeout_seconds,
        }),
      );
      return "ok";
    })
    .catch((err): RefreshOutcome => {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status === 400 || status === 401 || status === 403 || status === 422) {
        if (getStoreState().auth.refreshToken === sentToken) {
          expireSession("expired");
        }
        return "rejected";
      }
      return "failed";
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
};
