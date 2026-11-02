import { useState } from "react";
import { Table, type Column } from "@/components/shared/table";
import { PenIcon, CloseIcon } from "@/components/shared/icons";
import Modal from "@/components/shared/modal";
import type { BulkContractor } from "../bulk-contractors";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

export default function BulkContractorReview({
  rows,
  onEdit,
  onRemove,
  disabled = false,
}: {
  rows: BulkContractor[];
  onEdit: (row: BulkContractor) => void;
  onRemove: (row: BulkContractor) => void;
  disabled?: boolean;
}) {
  const [errorRow, setErrorRow] = useState<BulkContractor | null>(null);
  const metadata = useHiringMetadata();
  const label = (key: string) =>
    metadata.import_columns.find((column) => column.key === key)?.label ??
    metadata.import_columns.find((column) => key.endsWith(`.${column.key}`))
      ?.label ??
    key.replaceAll(".", " ");
  const formatError = (field: string, message: string, row: BulkContractor) => {
    const valueKey = field.includes(".") ? field.split(".").at(-1) : field;
    const value = String(row.values[valueKey as keyof typeof row.values] ?? "");

    if (/must be a valid ISO 3166-1 alpha-2 code/i.test(message)) {
      const country = metadata.contractor_countries.find(
        (option) => option.label.toLowerCase() === value.toLowerCase(),
      );
      return country
        ? `Use ${country.key} instead of ${value}.`
        : "Use the 2-letter country code instead of the full country name.";
    }

    if (/valid E\.164 phone number/i.test(message)) {
      const countryName = metadata.contractor_countries.find(
        (option) => option.key === row.values.country,
      )?.label;
      return countryName
        ? `Enter a valid phone number for ${countryName}, including its country calling code.`
        : "Enter a valid phone number, including its country calling code.";
    }

    if (/contract_type.*must be one of/i.test(message)) {
      return 'Use "fixed_rate" for a fixed amount per pay period, or "pay_as_you_go" for hourly work.';
    }

    if (/invoice_cycle.*must be one of/i.test(message)) {
      return 'Invoice cycle is when invoices are issued, not when payment is due. Use "last_day_of_month", "15th_of_month", "weekly", or "biweekly".';
    }

    if (/engagement_type.*must be one of/i.test(message)) {
      return 'Use "fixed_term" for a set end date, "ongoing" for work with no end date, or "project_based".';
    }

    const options = message.match(/must be one of:\s*(.+)\.?$/i)?.[1];
    if (options) {
      return `Choose one of: ${options.replaceAll("_", " ")}.`;
    }

    return message;
  };
  const getRowErrors = (row: BulkContractor) =>
    Object.entries(row.errors).sort(([first], [second]) =>
      label(first).localeCompare(label(second)),
    );
  const columns: Column<BulkContractor>[] = [
    {
      header: "Status",
      render: (row) => (
        <span
          className={
            row.status === "has_error"
              ? "text-(--color-text-error)"
              : "text-(--color-text-caption)"
          }
        >
          {row.status === "has_error" ? "Has error" : "Ready to upload"}
        </span>
      ),
    },
    {
      header: label("full_name"),
      render: (row) => (
        <span
          className={row.errors.full_name ? "text-(--color-text-error)" : ""}
        >
          {row.values.full_name || "No Value"}
        </span>
      ),
    },
    {
      header: label("email"),
      render: (row) => (
        <div>
          <span className="inline-flex items-center gap-3">
            <span
              className={row.errors.email ? "text-(--color-text-error)" : ""}
            >
              {row.values.email || "No Value"}
            </span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Edit ${row.values.full_name || `row ${row.row}`}`}
              onClick={() => onEdit(row)}
              className="text-(--color-text-active) [&_svg]:size-4 [&_path]:stroke-current"
            >
              <PenIcon />
            </button>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove row ${row.row}`}
              onClick={() => onRemove(row)}
            >
              <CloseIcon color="var(--color-text-error)" />
            </button>
          </span>
          {getRowErrors(row).length > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => setErrorRow(row)}
              className="mt-2 text-(--color-text-error) underline body-xs"
            >
              View {getRowErrors(row).length}{" "}
              {getRowErrors(row).length === 1 ? "error" : "errors"}
            </button>
          )}
        </div>
      ),
    },
    {
      header: label("phone"),
      render: (row) => (
        <span className={row.errors.phone ? "text-(--color-text-error)" : ""}>
          {row.values.phone || "No Value"}
        </span>
      ),
    },
  ];
  return (
    <section className="border border-(--color-secondary) bg-(--color-surface-primary) p-5">
      <Table
        data={rows}
        columns={columns}
        keyExtractor={(row) => String(row.row)}
        className="[&_table]:border-spacing-y-0 [&_td]:py-4 [&_th]:py-3"
      />
      {!rows.length && (
        <p className="p-6 text-center body-sm">
          This import has no contractors. Upload another CSV to continue.
        </p>
      )}
      <Modal
        isOpen={!!errorRow}
        onClose={() => setErrorRow(null)}
        className="max-w-[560px] p-6"
      >
        {errorRow && (
          <div>
            <h2 className="body-lg-semibold text-(--color-text-heading)">
              Fix errors for {errorRow.values.full_name || `row ${errorRow.row}`}
            </h2>
            <p className="mt-1 body-sm text-(--color-text-caption)">
              Correct these fields to continue with this contractor.
            </p>
            <ul className="mt-5 flex flex-col gap-4 text-left">
              {getRowErrors(errorRow).map(([field, message]) => (
                <li key={field} className="flex flex-col gap-1">
                  <span className="body-sm-semibold text-(--color-text-heading)">
                    {label(field)}
                  </span>
                  <span className="body-sm text-(--color-text-body)">
                    {formatError(field, message, errorRow)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setErrorRow(null)}
                className="px-4 py-2 body-sm text-(--color-text-body)"
              >
                Close
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  onEdit(errorRow);
                  setErrorRow(null);
                }}
                className="rounded bg-(--color-text-active) px-4 py-2 body-sm text-white disabled:opacity-50"
              >
                Edit row
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
