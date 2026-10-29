import axios from "axios";
import { getErrorMessage } from "@/utils/lib/error-utils";

export function billError(failure: unknown) {
  if (axios.isAxiosError(failure)) {
    const body = failure.response?.data;
    const fields = body?.data?.errors ?? body?.errors;
    if (fields && typeof fields === "object") {
      return (
        Object.values(fields)
          .flat()
          .filter((value) => typeof value === "string")
          .join("\n") || getErrorMessage(failure)
      );
    }
  }
  return getErrorMessage(failure);
}
