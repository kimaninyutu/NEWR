import { Table, type Column } from "@/components/shared/table";
import { PenIcon } from "@/components/shared/icons";
import { contractorErrors, type BulkContractor } from "../bulk-contractors";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

export default function BulkContractorReview({
  rows,
  onEdit,
}: {
  rows: BulkContractor[];
  onEdit: (row: BulkContractor) => void;
}) {
  const metadata = useHiringMetadata();
  const problems = (row: BulkContractor) =>
    contractorErrors(row, rows, metadata);
  const label = (key: string) =>
    metadata.import_columns.find((column) => column.key === key)?.label ?? key;
  const columns: Column<BulkContractor>[] = [
    {
      header: "Status",
      render: (row) => (
        <span
          className={
            problems(row).size
              ? "text-(--color-text-error)"
              : "text-(--color-text-disabled)"
          }
        >
          {problems(row).size ? "Has error" : "Ready to upload"}
        </span>
      ),
    },
    { header: label("full_name"), accessor: "full_name" },
    {
      header: label("email"),
      render: (row) => (
        <span className="inline-flex items-center gap-3">
          <span
            className={
              problems(row).has("email") ? "text-(--color-text-error)" : ""
            }
          >
            {row.email || "No Value"}
          </span>
          {problems(row).size > 0 && (
            <button
              type="button"
              aria-label={`Edit ${row.full_name || "contractor"}`}
              onClick={() => onEdit(row)}
              className="text-(--color-text-active) [&_svg]:size-4 [&_path]:stroke-current"
            >
              <PenIcon />
            </button>
          )}
        </span>
      ),
    },
    { header: label("phone"), accessor: "phone" },
  ];
  return (
    <section className="border border-(--color-secondary) bg-(--color-surface-primary) p-5">
      <Table
        data={rows}
        columns={columns}
        keyExtractor={(row) => row.id}
        className="[&_table]:border-spacing-y-0 [&_td]:py-4 [&_th]:py-3"
      />
    </section>
  );
}
