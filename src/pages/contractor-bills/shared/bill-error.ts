import axios from "axios";
import { getErrorMessage } from "@/utils/lib/error-utils";

export function billError(failure: unknown) {
  if (axios.isAxiosError(failure)) {
    const body = failure.response?.data;
    const fields = body?.data?.errors ?? body?.errors;
    if (fields && typeof fields === "object") {
      const messages = Object.values(fields)
        .flat()
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean);
      // A retried payment can report the same reason once per attempt.
      return [...new Set(messages)].join("\n") || getErrorMessage(failure);
    }
  }
  return getErrorMessage(failure);
}
