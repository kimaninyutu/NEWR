import { Table, type Column } from "@/components/shared/table";
import { PenIcon } from "@/components/shared/icons";
import { contractorErrors, type BulkContractor } from "../bulk-contractors";

export default function BulkContractorReview({
  rows,
  onEdit,
}: {
  rows: BulkContractor[];
  onEdit: (row: BulkContractor) => void;
}) {
  const columns: Column<BulkContractor>[] = [
    {
      header: "Status",
      render: (row) => (
        <span
          className={
            contractorErrors(row, rows).size
              ? "text-(--color-text-error)"
              : "text-(--color-text-disabled)"
          }
        >
          {contractorErrors(row, rows).size ? "Has error" : "Ready to upload"}
        </span>
      ),
    },
    { header: "Full Name", accessor: "full_name" },
    {
      header: "Email",
      render: (row) => (
        <span className="inline-flex items-center gap-3">
          <span
            className={
              contractorErrors(row, rows).has("email")
                ? "text-(--color-text-error)"
                : ""
            }
          >
            {row.email || "No Value"}
          </span>
          {contractorErrors(row, rows).size > 0 && (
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
    { header: "Phone Number", accessor: "phone" },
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
