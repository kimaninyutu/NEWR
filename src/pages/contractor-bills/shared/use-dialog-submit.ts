import { useState } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getServerValidationErrors } from "@/utils/lib/error-utils";
import { billError } from "./bill-error";

/**
 * Submit handling for a bill dialog form: a busy flag, server field errors
 * (422 `errors.<field>`) placed on the matching inputs, and anything else
 * shown as one form-level error.
 */
export function useDialogSubmit<T extends FieldValues>(
  setFieldError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit =
    (action: (values: T) => Promise<void>) => async (values: T) => {
      setBusy(true);
      setError("");
      try {
        await action(values);
      } catch (failure) {
        const fieldErrors = Object.entries(getServerValidationErrors(failure));
        const unplaced: string[] = [];
        for (const [field, message] of fieldErrors) {
          if ((fields as readonly string[]).includes(field))
            setFieldError(field as Path<T>, { type: "server", message });
          else unplaced.push(message);
        }
        // Field errors already sit under their inputs; say nothing twice.
        if (unplaced.length || !fieldErrors.length)
          setError(unplaced.join("\n") || billError(failure));
      } finally {
        setBusy(false);
      }
    };
  return { busy, error, submit };
}
