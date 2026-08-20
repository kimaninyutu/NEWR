import axios from "axios";
import type { UseFormSetError, FieldValues, Path } from "react-hook-form";

interface BackendError {
  message: string;
  status?: string;
  errors?: Record<string, string | string[]>;
}

export const getErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const serverData = err.response?.data as BackendError;

    if (serverData?.errors && typeof serverData.errors === "object") {
      const firstErrorKey = Object.keys(serverData.errors)[0];
      if (firstErrorKey) {
        const errorVal = serverData.errors[firstErrorKey];
        return Array.isArray(errorVal) ? errorVal[0] : errorVal;
      }
    }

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
  showToast?: (message: string, type: "error" | "success") => void
): boolean => {
  // Check for 422 (and optionally 400 if your API uses it for validation)
  if (axios.isAxiosError(error) && (error.response?.status === 422 || error.response?.status === 400 || error.response?.data?.status === "error")) {
    const serverData = error.response.data as BackendError;
    const validationErrors = serverData?.errors;

    if (validationErrors && typeof validationErrors === "object") {
      Object.entries(validationErrors).forEach(([key, messages]) => {
        if (messages) {
          const messageStr = Array.isArray(messages) ? messages[0] : messages;
          setError(key as Path<TFieldValues>, {
            type: "server",
            message: messageStr,
          });
        }
      });
      
      if (showToast) {
        const actualMessage = getErrorMessage(error);
        showToast(actualMessage || "Please correct the highlighted errors.", "error");
      }
      return true;
    }
  }
  return false;
};
