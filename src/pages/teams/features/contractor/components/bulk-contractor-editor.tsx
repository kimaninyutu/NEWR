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
import SearchableSelect from "@/components/shared/form/searchable-select";
import PhoneInput from "@/components/shared/form/phone-input";
import { CloseIcon } from "@/components/shared/icons";
import {
  formatImportError,
  importColumnKey,
  importErrorColumns,
  importFieldNoun,
  importFieldOptions,
  normalizeImportValues,
  type BulkContractor,
} from "../bulk-contractors";
import {
  useHiringMetadata,
  useHireCountryConfiguration,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import { useState } from "react";
import { cn } from "@/utils/utils";
import {
  getErrorMessage,
  getServerValidationErrors,
} from "@/utils/lib/error-utils";

// Long option lists get a search box; short ones stay a plain select.
const SEARCHABLE_COLUMNS = new Set([
  "country",
  "nationality",
  "state_province",
  "currency",
]);

const article = (noun: string) => (/^[aeiou]/i.test(noun) ? "an" : "a");

// "per month" for a pay frequency key or label.
const PAY_UNITS: Record<string, string> = {
  hourly: "hour",
  daily: "day",
  weekly: "week",
  biweekly: "two weeks",
  semi_monthly: "half month",
  monthly: "month",
  annual: "year",
  annually: "year",
  yearly: "year",
};
const payUnit = (frequency: string | undefined) => {
  const key = frequency?.trim().toLowerCase().replaceAll(" ", "_");
  return key ? (PAY_UNITS[key] ?? key.replaceAll("_", " ")) : "";
};
const rate = (amount = "", currency = "", frequency?: string) =>
  [currency, amount.trim()].filter(Boolean).join(" ") +
  (payUnit(frequency) ? ` per ${payUnit(frequency)}` : "");

// `fix` opens on just the fields with problems, with their CSV values and an
// Exclude action. If an error can't be tied to a column, it shows every field.
export default function BulkContractorEditor({
  row,
  fileName,
  fix = false,
  onClose,
  onSave,
  onExclude,
}: {
  row: BulkContractor;
  fileName?: string;
  fix?: boolean;
  onClose: () => void;
  onSave: (values: Record<string, string>) => Promise<BulkContractor>;
  onExclude?: () => void;
}) {
  const metadata = useHiringMetadata();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fixFields] = useState(() =>
    fix ? importErrorColumns(row, metadata) : [],
  );
  const [showAll, setShowAll] = useState(false);
  const fixing = fixFields.length > 0 && !showAll;
  const shown = fixing
    ? metadata.import_columns.filter((column) => fixFields.includes(column.key))
    : metadata.import_columns;
  const name = row.values.full_name?.trim() || `Row ${row.row}`;
  const fieldLabel = (key: string, fallback: string) => {
    if (!fixing) return fallback;
    if (key === "currency") return "Contract currency";
    const noun = importFieldNoun(key, metadata);
    return noun.charAt(0).toUpperCase() + noun.slice(1);
  };
  const single = fixing && fixFields.length === 1 ? fixFields[0] : undefined;
  const title = single
    ? `${importFieldOptions(single, metadata) ? "Choose" : "Enter"} ${fieldLabel(single, "").toLowerCase()}`
    : fixing
      ? `Fix ${name}`
      : "Contractor Details";
  const fieldProblem = (key: string) => {
    const entry = Object.entries(row.errors).find(
      ([field]) => importColumnKey(field, metadata) === key,
    );
    return entry && formatImportError(entry[0], entry[1], row, metadata);
  };
  const methods = useForm<Record<string, string>>({
    defaultValues: normalizeImportValues(row.values, metadata),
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
  const current = useWatch({ control: methods.control });
  const configuration = useHireCountryConfiguration(country);
  // What the CSV held, and why it can't be used as it is.
  const original = (key: string) => {
    const value = row.values[key]?.trim();
    if (value) return { value, note: fieldProblem(key) };
    if (key === "currency" && row.values.pay_rate?.trim())
      return {
        value: rate(row.values.pay_rate, "", row.values.pay_frequency),
        note: "The file includes an amount but no currency.",
      };
    return {
      value: "Empty",
      note: `The file has no ${importFieldNoun(key, metadata)}.`,
    };
  };
  // A likely value to pick in one click while the field is still empty.
  const suggestion = (key: string) => {
    if (key !== "currency" || current[key]?.trim()) return;
    const option = metadata.currencies.find((item) => item.key === "USD");
    return (
      option && { option, hint: "Select the currency stated in the contract." }
    );
  };
  const updatedRate =
    fixing &&
    methods.formState.isDirty &&
    fixFields.some((key) =>
      ["currency", "pay_rate", "pay_frequency"].includes(key),
    ) &&
    current.currency?.trim() &&
    current.pay_rate?.trim()
      ? rate(current.pay_rate, current.currency, current.pay_frequency)
      : "";
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!busy) onClose();
      }}
      closeOnOutsideClick={!busy}
      className={cn("rounded-[3px]", fix ? "max-w-[516px]" : "max-w-[440px]")}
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
              // A correction can surface problems in fields not shown here.
              const keys = Object.keys(updated.errors).map((key) =>
                importColumnKey(key, metadata),
              );
              if (
                fixing &&
                keys.some((key) => !key || !fixFields.includes(key))
              )
                setShowAll(true);
              for (const [key, message] of Object.entries(updated.errors))
                methods.setError(importColumnKey(key, metadata) ?? key, {
                  type: "server",
                  message,
                });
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
        className={cn(
          "max-h-[90vh] overflow-y-auto body-sm text-(--color-text-body)",
          fix ? "space-y-6 p-7" : "space-y-5 p-6",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className={cn(
                "text-(--color-text-heading)",
                fix ? "body-lg-semibold" : "body-md-semibold",
              )}
            >
              {title}
            </h2>
            {fix && (
              <p className="mt-1 body-sm text-(--color-text-body)">
                {name} · Row {row.row}
                {fileName ? ` in ${fileName}` : ""}
              </p>
            )}
          </div>
          {!fix && (
            <button
              type="button"
              aria-label="Close contractor details"
              onClick={onClose}
              disabled={busy}
            >
              <CloseIcon color="var(--color-text-error)" />
            </button>
          )}
        </div>
        <fieldset disabled={busy} className="space-y-5">
          {shown.map((column) => {
            const label = fieldLabel(column.key, column.label);
            const noun = importFieldNoun(column.key, metadata);
            const suggested = fixing ? suggestion(column.key) : undefined;
            return (
              <div key={column.key} className="space-y-4">
                {fixing && (
                  <div className="rounded border border-[#E6E6EE] bg-[#F8F8FB] px-4 py-5">
                    <p className="body-xs text-(--color-text-body)">
                      Original CSV value
                    </p>
                    <p className="mt-2 break-all body-lg-semibold text-(--color-text-heading)">
                      {original(column.key).value}
                    </p>
                    {original(column.key).note && (
                      <p className="mt-2 body-sm text-(--color-text-body)">
                        {original(column.key).note}
                      </p>
                    )}
                  </div>
                )}
                <Controller
                  name={column.key}
                  control={methods.control}
                  render={({ field, fieldState }) => {
                    const errorMessage =
                      fieldState.error?.message ??
                      // In fix mode the problem already shows above the field.
                      (!fixing && field.value === row.values[column.key]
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
                          label={label}
                          optional={!column.required}
                          errorMessage={errorMessage}
                        />
                      );
                    if (options) {
                      const value =
                        options.find(
                          (option) =>
                            option.key === field.value ||
                            option.label === field.value,
                        )?.key ?? field.value;
                      const select = (next: string) => {
                        field.onChange(next);
                        if (column.key === "country")
                          methods.setValue("state_province", "", {
                            shouldValidate: true,
                          });
                      };
                      return SEARCHABLE_COLUMNS.has(column.key) ? (
                        <SearchableSelect
                          name={field.name}
                          value={value ?? ""}
                          onBlur={field.onBlur}
                          label={label}
                          optional={!column.required}
                          options={selectOptions(options)}
                          placeholder={
                            fixing
                              ? `Select ${article(noun)} ${noun}`
                              : undefined
                          }
                          searchPlaceholder={`Search ${column.label.toLowerCase()}`}
                          errorMessage={errorMessage}
                          onChange={select}
                        />
                      ) : (
                        <Select
                          {...field}
                          value={value}
                          label={label}
                          optional={!column.required}
                          options={selectOptions(options)}
                          errorMessage={errorMessage}
                          onChange={(event) => select(event.target.value)}
                        />
                      );
                    }
                    return (
                      <Input
                        {...field}
                        label={label}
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
                {suggested && (
                  <button
                    type="button"
                    onClick={() =>
                      methods.setValue(column.key, suggested.option.key, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    className="block w-full rounded border border-[#E6E6EE] px-3 py-4 text-left hover:bg-[#FAFAFC]"
                  >
                    <span className="body-md text-(--color-text-active)">
                      {suggested.option.key}
                      <span className="ml-3">{suggested.option.label}</span>
                    </span>
                    <span className="mt-2 block body-sm text-(--color-text-body)">
                      {suggested.hint}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
          {updatedRate && (
            <p className="body-sm text-(--color-text-active)">
              Updated rate<span className="mx-2">·</span>
              {updatedRate}
            </p>
          )}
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
        {fix ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <Button
                size="SMALL"
                color="WHITE"
                variant="SECONDARY"
                className="px-4 normal-case body-md-semibold"
                onClick={onExclude}
                disabled={busy || !onExclude}
              >
                Exclude row
              </Button>
              <Button
                size="SMALL"
                variant="SECONDARY"
                type="submit"
                className="px-4 normal-case body-md-semibold"
                disabled={busy || !methods.formState.isDirty}
              >
                {busy ? "Saving…" : "Save correction"}
              </Button>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="body-sm text-(--color-text-active) hover:underline"
            >
              Back to review
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            <Button
              size="SMALL"
              color="WHITE"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button size="SMALL" type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        )}
      </form>
    </Modal>
  );
}
