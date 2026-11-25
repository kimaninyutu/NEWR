import { useRef, useState } from "react";
import axios from "axios";
import { apiError } from "./api-error";

export function useGuardedMutation() {
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);
  async function run<T>(
    action: () => Promise<T>,
    onSuccess: (result: T) => void,
  ) {
    if (writing.current || uncertain) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await action();
      onSuccess(result);
    } catch (failure) {
      const unknownOutcome =
        axios.isAxiosError(failure) &&
        (!failure.response || failure.response.status >= 500);
      setUncertain(unknownOutcome);
      setError(
        unknownOutcome
          ? "We could not confirm the result. Refresh the status before trying again."
          : apiError(failure),
      );
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  // After the caller has re-read the latest state, the unknown outcome is
  // resolved and actions can be tried again.
  const reset = () => {
    setUncertain(false);
    setError("");
  };
  return { busy, error, uncertain, run, setError, reset };
}
