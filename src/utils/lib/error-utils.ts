import axios from "axios";
import type { UseFormSetError, FieldValues, Path } from "react-hook-form";

interface BackendError {
  message: string;
  status?: string;
  errors?: Record<string, string | string[]>;
  data?: { errors?: Record<string, string | string[]> };
}

// Hiring validators return errors at the top level; controller checks use data.errors.
export const getServerValidationErrors = (
  error: unknown,
): Record<string, string> => {
  if (!axios.isAxiosError(error)) return {};
  const body = error.response?.data as BackendError | undefined;
  const fields = body?.errors ?? body?.data?.errors;
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) return {};
  return Object.fromEntries(
    Object.entries(fields).flatMap(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.find(
            (value) => typeof value === "string" && value.length > 0,
          )
        : messages;
      return typeof message === "string" && message.length > 0
        ? [[field, message]]
        : [];
    }),
  );
};

// Not "check your internet": this message is shown without confirming the
// server is unreachable, so the cause may be on our side (the backend is down,
// or one route is blocked) while the user's connection is fine.
export const NO_CONNECTION_MESSAGE =
  "We couldn't reach Rolla. Check your connection and try again.";

export const TIMEOUT_MESSAGE =
  "This is taking longer than usual. Please try again.";

// The request was sent but no reply came back: offline, timed out, or the
// backend is unreachable. Cancelled requests don't count.
export const isConnectionError = (err: unknown): boolean =>
  axios.isAxiosError(err) &&
  !err.response &&
  !!err.request &&
  err.code !== axios.AxiosError.ERR_CANCELED;

// The request hit its axios `timeout`: the server is slow, not unreachable.
export const isTimeoutError = (err: unknown): boolean =>
  axios.isAxiosError(err) &&
  (err.code === axios.AxiosError.ECONNABORTED ||
    err.code === axios.AxiosError.ETIMEDOUT);

export const getErrorMessage = (err: unknown): string => {
  if (isTimeoutError(err)) return TIMEOUT_MESSAGE;
  if (isConnectionError(err)) return NO_CONNECTION_MESSAGE;

  if (axios.isAxiosError(err)) {
    const serverData = err.response?.data as BackendError;

    const firstFieldError = Object.values(getServerValidationErrors(err))[0];
    if (firstFieldError) return firstFieldError;

    return serverData?.message || err.message;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return typeof err === "string" ? err : "An unexpected error occurred";
};

export interface WalletActionError {
  message: string;
  status?: number;
  /** Present on 429s — how long to disable the retry action for. */
  retryAfterSeconds?: number;
  /** True on 409 — the wallet already exists, caller should refresh the list. */
  alreadyExists?: boolean;
}

// Adds the status-specific *behavior* the wallet create/verify contract in
// bridge-business-usd-wallet-frontend.md calls for (409 → refresh, 429 →
// disable retrying) on top of whatever message the backend actually sent —
// it never overrides that message with hardcoded copy.
export const classifyWalletActionError = (err: unknown): WalletActionError => {
  const message = getErrorMessage(err);

  if (axios.isAxiosError(err)) {
    const status = err.response?.status;

    if (status === 409) {
      return { message, status, alreadyExists: true };
    }

    if (status === 429) {
      const header = err.response?.headers?.["retry-after"];
      const seconds = header ? Number(header) : NaN;
      const date = header ? Date.parse(String(header)) : NaN;
      const parsed = Number.isFinite(seconds)
        ? seconds
        : Math.max(0, Math.ceil((date - Date.now()) / 1000));
      return {
        message,
        status,
        retryAfterSeconds: Number.isFinite(parsed) ? parsed : 30,
      };
    }

    return { message, status };
  }

  return { message };
};

export const handleServerValidationError = <TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  showToast?: (message: string, type: "error" | "success") => void,
): boolean => {
  // Check for 422 (and optionally 400 if your API uses it for validation)
  if (
    axios.isAxiosError(error) &&
    (error.response?.status === 422 ||
      error.response?.status === 400 ||
      error.response?.data?.status === "error")
  ) {
    const validationErrors = getServerValidationErrors(error);

    if (Object.keys(validationErrors).length > 0) {
      Object.entries(validationErrors).forEach(([key, message]) => {
        setError(key as Path<TFieldValues>, {
          type: "server",
          message,
        });
      });

      if (showToast) {
        const actualMessage = getErrorMessage(error);
        showToast(
          actualMessage || "Please correct the highlighted errors.",
          "error",
        );
      }
      return true;
    }
  }
  return false;
};
