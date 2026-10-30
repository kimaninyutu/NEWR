import { Table, type Column } from "@/components/shared/table";
import { PenIcon, CloseIcon } from "@/components/shared/icons";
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
  const metadata = useHiringMetadata();
  const label = (key: string) =>
    metadata.import_columns.find((column) => column.key === key)?.label ?? key;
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
          {Object.keys(row.errors).length > 0 && (
            <p className="mt-2 body-xs text-(--color-text-error)">
              {Object.values(row.errors).join(" ")}
            </p>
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
    </section>
  );
}
