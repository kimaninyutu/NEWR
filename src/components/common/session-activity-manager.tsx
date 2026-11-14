import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { selectAuthToken } from "@/utils/lib/store/auth-store/authSlice";
import { getStoreState, type RootState } from "@/utils/lib/store/store";
import { useLogout } from "@/utils/hooks/useLogout";
import {
  IDLE_WARNING_SECONDS,
  SESSION_ENDED_KEY,
  TICK_INTERVAL_MS,
  accessTokenNeedsRefresh,
  clearLocalSession,
  getIdleTimeoutMs,
  getLastActivityAt,
  markActivity,
  parseSessionEnded,
  redirectForReason,
  refreshAccessToken,
  signOutForInactivity,
} from "@/utils/lib/session";

const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
  "mousemove",
] as const;
const ACTIVITY_THROTTLE_MS = 5_000;

/** Tracks real user input, warns before the idle timeout and keeps the access token fresh. */
const SessionActivityManager = () => {
  const token = useSelector(selectAuthToken);
  const hasRefreshToken = useSelector(
    (state: RootState) => !!state.auth.refreshToken,
  );
  // Sessions from before refresh tokens existed keep today's behaviour
  const active = !!token && hasRefreshToken;

  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const warningVisible = secondsLeft !== null;
  const warningRef = useRef(false);
  useEffect(() => {
    warningRef.current = warningVisible;
  }, [warningVisible]);
  const { logout, isLoading: loggingOut } = useLogout();
  const signingOutRef = useRef(false);

  const handleSignOut = () => {
    signingOutRef.current = true;
    void logout();
  };

  useEffect(() => {
    if (!active) return;
    signingOutRef.current = false;

    let lastWrite = 0;
    const onActivity = () => {
      // while the warning is up, only its buttons (or another tab) count
      if (warningRef.current) return;
      const now = Date.now();
      // woke from sleep past the timeout: sign out instead of reviving the session
      if (now - getLastActivityAt() >= getIdleTimeoutMs()) return tick();
      if (now - lastWrite < ACTIVITY_THROTTLE_MS) return;
      lastWrite = now;
      markActivity();
    };

    const tick = () => {
      if (signingOutRef.current || !getStoreState().auth.token) return;
      const timeoutMs = getIdleTimeoutMs();
      const idleMs = Date.now() - getLastActivityAt();

      if (idleMs >= timeoutMs) {
        signOutForInactivity();
      } else if (idleMs >= timeoutMs - IDLE_WARNING_SECONDS * 1000) {
        setSecondsLeft(Math.ceil((timeoutMs - idleMs) / 1000));
      } else {
        setSecondsLeft(null);
        if (accessTokenNeedsRefresh()) void refreshAccessToken();
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === SESSION_ENDED_KEY && e.newValue) {
        const reason = parseSessionEnded(e.newValue);
        clearLocalSession(reason);
        void redirectForReason(reason);
      } else {
        tick();
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };

    ACTIVITY_EVENTS.forEach((evt) =>
      window.addEventListener(evt, onActivity, {
        capture: true,
        passive: true,
      }),
    );
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    tick();
    const interval = window.setInterval(
      tick,
      warningVisible ? 1000 : TICK_INTERVAL_MS,
    );

    return () => {
      ACTIVITY_EVENTS.forEach((evt) =>
        window.removeEventListener(evt, onActivity, { capture: true }),
      );
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
    };
  }, [active, warningVisible]);

  // drop any stale warning when the session ends
  useEffect(() => () => setSecondsLeft(null), [active]);

  if (!active || !warningVisible) return null;

  const staySignedIn = () => {
    markActivity();
    setSecondsLeft(null);
    void refreshAccessToken();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-warning-title"
        className="w-full max-w-[420px] bg-white rounded-lg border border-[#EEEEF4] p-6 text-center"
      >
        <h2
          id="idle-warning-title"
          className="text-lg font-semibold text-[#1F1B2E]"
        >
          Are you still there?
        </h2>
        <p className="mt-2 text-sm text-[#514A68]">
          You&apos;ll be signed out in {secondsLeft} second
          {secondsLeft === 1 ? "" : "s"} due to inactivity.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loggingOut}
            className="flex-1 rounded bg-[#EEEEF4] px-4 py-[10px] text-[#514A68] font-medium cursor-pointer disabled:opacity-60"
          >
            Sign out
          </button>
          <button
            type="button"
            onClick={staySignedIn}
            className="flex-1 rounded bg-[#3C329D] px-4 py-[10px] text-white font-medium cursor-pointer"
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionActivityManager;
