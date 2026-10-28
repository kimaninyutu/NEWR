import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { CloseIcon } from "@/components/shared/icons";
import { importFieldOptions, type BulkContractor } from "../bulk-contractors";
import {
  useHiringMetadata,
  useHireCountryConfiguration,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import { useState } from "react";
import {
  getErrorMessage,
  getServerValidationErrors,
} from "@/utils/lib/error-utils";

export default function BulkContractorEditor({
  row,
  onClose,
  onSave,
}: {
  row: BulkContractor;
  onClose: () => void;
  onSave: (values: Record<string, string>) => Promise<BulkContractor>;
}) {
  const metadata = useHiringMetadata();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const methods = useForm<Record<string, string>>({
    defaultValues: row.values,
    mode: "onChange",
    resolver: (values) => {
      const errors: FieldErrors<Record<string, string>> = {};
      for (const column of metadata.import_columns)
        if (column.required && !values[column.key]?.trim())
          errors[column.key] = {
            type: "required",
            message: `${column.label} is required`,
          };
      return Object.keys(errors).length
        ? { values: {}, errors }
        : { values, errors: {} };
    },
  });
  const country = useWatch({ control: methods.control, name: "country" });
  const configuration = useHireCountryConfiguration(country);
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!busy) onClose();
      }}
      closeOnOutsideClick={!busy}
      className="max-w-[440px] rounded-[3px]"
      overlayClassName="bg-black/20 backdrop-blur-none"
    >
      <form
        onSubmit={methods.handleSubmit(async (values) => {
          if (busy) return;
          setBusy(true);
          setError("");
          try {
            const updated = await onSave(values);
            if (Object.keys(updated.errors).length) {
              for (const [key, message] of Object.entries(updated.errors))
                methods.setError(key, { type: "server", message });
              setError("Correct the highlighted fields before continuing.");
            } else onClose();
          } catch (failure) {
            for (const [key, message] of Object.entries(
              getServerValidationErrors(failure),
            ))
              methods.setError(key, { type: "server", message });
            setError(getErrorMessage(failure));
          } finally {
            setBusy(false);
          }
        })}
        className="max-h-[90vh] space-y-5 overflow-y-auto p-6 body-sm text-(--color-text-body)"
      >
        <div className="flex items-center justify-between">
          <h2 className="body-md-semibold">Contractor Details</h2>
          <button
            type="button"
            aria-label="Close contractor details"
            onClick={onClose}
            disabled={busy}
          >
            <CloseIcon color="var(--color-text-error)" />
          </button>
        </div>
        <fieldset disabled={busy} className="space-y-5">
          {metadata.import_columns.map((column) => (
            <Controller
              key={column.key}
              name={column.key}
              control={methods.control}
              render={({ field, fieldState }) => {
                const errorMessage =
                  fieldState.error?.message ??
                  (field.value === row.values[column.key]
                    ? row.errors[column.key]
                    : undefined);
                const options =
                  column.key === "state_province"
                    ? configuration.data?.provinces
                    : importFieldOptions(column.key, metadata);
                if (column.key === "phone")
                  return (
                    <PhoneInput
                      {...field}
                      label={column.label}
                      optional={!column.required}
                      allowedCountries={metadata.supported_countries.map(
                        (item) => item.key,
                      )}
                      defaultCountry={metadata.supported_countries[0]?.key}
                      errorMessage={errorMessage}
                    />
                  );
                if (options)
                  return (
                    <Select
                      {...field}
                      value={
                        options.find(
                          (option) =>
                            option.key === field.value ||
                            option.label === field.value,
                        )?.key ?? field.value
                      }
                      label={column.label}
                      optional={!column.required}
                      options={selectOptions(options)}
                      errorMessage={errorMessage}
                      onChange={(event) => {
                        field.onChange(event);
                        if (column.key === "country")
                          methods.setValue("state_province", "", {
                            shouldValidate: true,
                          });
                      }}
                    />
                  );
                return (
                  <Input
                    {...field}
                    label={column.label}
                    optional={!column.required}
                    type={
                      column.key.endsWith("date")
                        ? "date"
                        : column.key === "email"
                          ? "email"
                          : "text"
                    }
                    errorMessage={errorMessage}
                  />
                );
              }}
            />
          ))}
        </fieldset>
        {error && (
          <p role="alert" className="body-xs text-(--color-text-error)">
            {error}
          </p>
        )}
        {configuration.error && (
          <div role="alert">
            <p>{configuration.error}</p>
            <button
              type="button"
              className="underline"
              onClick={configuration.retry}
            >
              Try again
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-6">
          <Button size="SMALL" color="WHITE" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button size="SMALL" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
