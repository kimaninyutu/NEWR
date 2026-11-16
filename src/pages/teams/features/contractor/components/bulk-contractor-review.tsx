import type { ReactNode } from "react";
import Button from "@/components/shared/form/button";
import { cn } from "@/utils/utils";
import {
  importProblem,
  importRowNeed,
  type BulkContractor,
} from "../bulk-contractors";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
const WORDS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const inWords = (count: number) => WORDS[count] ?? String(count);
const article = (noun: string) => (/^[aeiou]/i.test(noun) ? "an" : "a");

type Column = {
  header: string;
  render: (row: BulkContractor) => ReactNode;
  className?: string;
};

function Summary({
  tone,
  title,
  description,
  action,
  onAction,
  disabled,
}: {
  tone: "success" | "error";
  title: string;
  description: string;
  action?: string;
  onAction?: () => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded border px-5 py-6",
        tone === "success"
          ? "border-[#CDE8D2] bg-[#EEF8F0]"
          : "border-[#F6D3CE] bg-[#FDF1EF]",
      )}
    >
      <div>
        <h2 className="body-md-semibold text-(--color-text-heading)">
          {title}
        </h2>
        <p className="mt-2 body-sm text-(--color-text-body)">{description}</p>
      </div>
      {action && (
        <Button
          color="WHITE"
          variant="SECONDARY"
          size="SMALL"
          className="normal-case body-md-semibold"
          disabled={disabled}
          onClick={onAction}
        >
          {action}
        </Button>
      )}
    </div>
  );
}

function RecordsTable({
  title,
  description,
  rows,
  columns,
  rowClassName,
  onRowClick,
}: {
  title: string;
  description: string;
  rows: BulkContractor[];
  columns: Column[];
  rowClassName?: (row: BulkContractor) => string;
  onRowClick?: (row: BulkContractor) => void;
}) {
  return (
    <section className="overflow-hidden rounded border border-[#E6E6EE] bg-(--color-surface-primary)">
      <header className="px-6 pt-5 pb-4">
        <h2 className="body-md-semibold text-(--color-text-heading)">
          {title}
        </h2>
        <p className="mt-1 body-xs text-(--color-text-caption)">
          {description}
        </p>
      </header>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="bg-[#F8F8FB]">
              {columns.map((column) => (
                <th
                  key={column.header}
                  scope="col"
                  className="px-6 py-4 body-xs font-normal whitespace-nowrap text-(--color-text-caption)"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.row}
                onClick={onRowClick && (() => onRowClick(row))}
                className={cn(
                  "border-t border-[#EEEEF4] body-xs text-(--color-text-heading)",
                  rowClassName?.(row),
                )}
              >
                {columns.map((column, index) => (
                  <td
                    key={column.header}
                    className={cn(
                      "px-6 py-5 align-middle whitespace-nowrap",
                      index === 0 && "body-sm",
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// `feedback` is the first look after upload: good rows and rows to fix in
// separate tables. `records` is one table of every row, in CSV order.
export default function BulkContractorReview({
  mode,
  fileName,
  rows,
  excluded,
  onFix,
  onEdit,
  onRestore,
  disabled = false,
}: {
  mode: "feedback" | "records";
  fileName: string;
  rows: BulkContractor[];
  excluded: number[];
  onFix: (row: BulkContractor) => void;
  onEdit: (row: BulkContractor) => void;
  onRestore: (rows: number[]) => void;
  disabled?: boolean;
}) {
  const metadata = useHiringMetadata();
  const isExcluded = (row: BulkContractor) => excluded.includes(row.row);
  const hasError = (row: BulkContractor) => row.status === "has_error";
  const included = rows.filter((row) => !isExcluded(row));
  const toFix = included.filter(hasError);
  const good = included.filter((row) => !hasError(row));
  const left = rows.filter(isExcluded);

  const optionLabel = (
    options: { key: string; label: string }[],
    value: string,
  ) => options.find((option) => option.key === value)?.label ?? value;
  const text = (value: string | undefined) => value?.trim() || "—";
  const amount = (value: string | undefined) => {
    const raw = value?.replaceAll(",", "").trim();
    if (!raw) return "—";
    const number = Number(raw);
    return Number.isFinite(number)
      ? number.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : raw;
  };
  const date = (value: string | undefined) => {
    if (!value?.trim()) return "—";
    const parsed = new Date(`${value.trim()}T12:00:00`);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };
  const fullName = (row: BulkContractor) =>
    row.values.full_name?.trim() || `Row ${row.row}`;
  const firstName = (row: BulkContractor) =>
    row.values.full_name?.trim().split(/\s+/)[0] || `row ${row.row}`;

  const details: Column[] = [
    { header: "Full name", render: (row) => text(row.values.full_name) },
    {
      header: "Email address",
      render: (row) => text(row.values.email),
    },
    {
      header: "Phone number",
      render: (row) => text(row.values.phone),
    },
    {
      header: "Work country",
      render: (row) =>
        text(
          row.values.country &&
            optionLabel(metadata.contractor_countries, row.values.country),
        ),
    },
    { header: "Pay amount", render: (row) => amount(row.values.pay_rate) },
    { header: "Currency", render: (row) => text(row.values.currency) },
    {
      header: "Pay basis",
      render: (row) =>
        text(
          row.values.pay_frequency
            ? optionLabel(metadata.pay_frequencies, row.values.pay_frequency)
            : row.values.contract_type &&
                optionLabel(metadata.contract_types, row.values.contract_type),
        ),
    },
    {
      header: "Start date",
      render: (row) => date(row.values.start_date),
    },
  ];
  const ready: Column = {
    header: "Status",
    render: () => <span className="text-(--color-text-success)">Ready</span>,
  };
  // Clicking a ready row opens it for editing.
  const clickable = "cursor-pointer hover:bg-[#FAFAFC]";
  const editRow = (row: BulkContractor) => {
    if (!disabled && !isExcluded(row) && !hasError(row)) onEdit(row);
  };

  if (!rows.length)
    return (
      <section className="rounded border border-[#E6E6EE] bg-(--color-surface-primary) p-6 text-center body-sm">
        This import has no contractors. Upload another CSV to continue.
      </section>
    );

  if (mode === "feedback")
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Summary
            tone="success"
            title={plural(good.length, "good row")}
            description={
              good.length
                ? "Ready to add. No changes needed."
                : "No rows are ready yet."
            }
          />
          <Summary
            tone="error"
            title={`${plural(toFix.length, "row")} to fix`}
            description="Missing or wrong details. Fix them below or in your CSV."
            action={toFix.length === 1 ? "Fix row" : "Fix rows"}
            onAction={() => onFix(toFix[0])}
            disabled={disabled}
          />
        </div>
        <RecordsTable
          title="Rows to fix"
          description={`${plural(toFix.length, "row")} · fix ${toFix.length === 1 ? "it" : "them"} here, or fix your CSV and upload it again`}
          rows={toFix}
          columns={[
            ...details,
            {
              header: "Problem",
              render: (row) => (
                <span className="text-(--color-text-error)">
                  {importProblem(row, metadata)}
                </span>
              ),
            },
          ]}
          rowClassName={() => "bg-[#FDF1EF]"}
        />
        {good.length > 0 && (
          <RecordsTable
            title="Good rows"
            description={`${plural(good.length, "row")} · ready for Agreement`}
            rows={good}
            columns={[...details, ready]}
            rowClassName={() => (disabled ? "" : clickable)}
            onRowClick={disabled ? undefined : editRow}
          />
        )}
      </div>
    );

  // One table: every row in CSV order, with what each one needs.
  const status: Column = {
    header: "Status",
    render: (row) => {
      // Restorable at any time, even while other rows still need fixing.
      if (isExcluded(row))
        return (
          <span className="whitespace-nowrap">
            Excluded ·{" "}
            <button
              type="button"
              disabled={disabled}
              aria-label={`Restore ${fullName(row)}`}
              onClick={(event) => {
                event.stopPropagation();
                onRestore([row.row]);
              }}
              className="text-(--color-text-active) hover:underline disabled:opacity-50"
            >
              Restore
            </button>
          </span>
        );
      if (!hasError(row)) return ready.render(row);
      const need = importRowNeed(row, metadata);
      return (
        <button
          type="button"
          disabled={disabled}
          aria-label={`Fix ${fullName(row)}`}
          onClick={(event) => {
            event.stopPropagation();
            onFix(row);
          }}
          className="whitespace-nowrap text-(--color-text-active) hover:underline disabled:opacity-50"
        >
          {need.noun ? `Fix ${need.noun}` : "Fix details"}
        </button>
      );
    },
  };

  let banner: ReactNode;
  if (toFix.length) {
    const first = toFix[0];
    const need = importRowNeed(first, metadata);
    const verb = need.choose ? "Choose" : "Enter";
    banner = (
      <Summary
        tone="error"
        title={
          toFix.length > 1
            ? `${plural(toFix.length, "contractor")} need attention`
            : need.noun
              ? need.missing
                ? `One contractor needs ${article(need.noun)} ${need.noun}`
                : `One contractor needs a valid ${need.noun}`
              : "One contractor needs attention"
        }
        description={
          toFix.length > 1
            ? "Fix or exclude the highlighted rows before continuing."
            : need.noun
              ? `${verb} the ${need.missing ? "missing" : "correct"} ${need.noun} for ${firstName(first)} before continuing.`
              : `Fix the details for ${firstName(first)} before continuing.`
        }
        action={toFix.length > 1 ? "Review rows" : "Review row"}
        onAction={() => onFix(first)}
        disabled={disabled}
      />
    );
  } else if (left.length) {
    banner = (
      <Summary
        tone="success"
        title={`${plural(included.length, "contractor")} included`}
        description={`${
          left.length === 1
            ? `${fullName(left[0])} is excluded.`
            : `${left.length} rows are excluded.`
        } Review the ${inWords(included.length)} included ${included.length === 1 ? "record" : "records"} before continuing.`}
        action={left.length === 1 ? "Restore row" : "Restore all"}
        onAction={() => onRestore(left.map((row) => row.row))}
        disabled={disabled}
      />
    );
  } else {
    banner = (
      <Summary
        tone="success"
        title={
          included.length === 1
            ? "The contractor is ready"
            : `All ${plural(included.length, "contractor")} are ready`
        }
        description="Check the details before continuing."
      />
    );
  }

  return (
    <div className="space-y-4">
      {banner}
      <RecordsTable
        title="Contractor records"
        description={`${fileName} · ${plural(rows.length, "row")}`}
        rows={rows}
        columns={[...details, status]}
        rowClassName={(row) =>
          isExcluded(row)
            ? "bg-[#F6F6F9]"
            : hasError(row)
              ? "bg-[#FDF1EF]"
              : disabled
                ? ""
                : clickable
        }
        onRowClick={disabled ? undefined : editRow}
      />
    </div>
  );
}
