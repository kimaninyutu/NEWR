import { DotsIcon } from "@/components/shared/icons";
import FormatCurrency from "@/components/shared/format-currency";
import { ShimmerRows } from "../../../common/shimmer-rows";
import type { Employee } from "../data";

interface EmployeeTableProps {
  employees: Employee[];
  /** Shimmer rows under the real headers while the employees load. */
  loading?: boolean;
  /** `anchor` is the trigger button's rect, for anchoring a popover menu. */
  onRowAction?: (employee: Employee, anchor: DOMRect) => void;
}

const columns = [
  { key: "name", label: "Name" },
  { key: "gross", label: "Gross" },
  { key: "benefits", label: "Benefits" },
  { key: "tax", label: "Tax" },
  { key: "deductions", label: "Deductions" },
  { key: "netPay", label: "Net Pay" },
] as const;

/** Rows shimmered while loading. */
const SHIMMER_ROWS = 5;

export const EmployeeTable = ({
  employees,
  loading = false,
  onRowAction,
}: EmployeeTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[680px] border-collapse text-left body-xs">
      <thead className="bg-[#F8FAFC] text-base font-medium text-[#363146]">
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              className={`py-3 font-medium ${
                column.key === "name" ? "px-5" : "px-3"
              }`}>
              {column.label}
            </th>
          ))}
          {onRowAction && <th />}
        </tr>
      </thead>
      <tbody>
        {loading && (
          <ShimmerRows rows={SHIMMER_ROWS} columns={columns.length + (onRowAction ? 1 : 0)} />
        )}
        {employees.map((employee) => (
          <tr
            key={employee.id}
            className={`${
              onRowAction ? "cursor-pointer hover:bg-[#FAFAFD]" : ""
            } ${employee.skipped ? "opacity-50" : ""} border-b border-[#EEEEF4] text-[#363146] text-base transition-colors`}>
            {columns.map((column) => (
              <td
                key={column.key}
                className={`py-3.5 ${column.key === "name" ? "px-5" : "px-3"}`}>
                {column.key === "name" ? (
                  <span className="flex items-center gap-2">
                    {employee.name}
                    {employee.skipped && (
                      <span className="rounded bg-[#EEEEF4] px-2 py-0.5 body-xs text-[#514A68]">
                        Skipped
                      </span>
                    )}
                  </span>
                ) : (
                  <FormatCurrency
                    amount={Number(employee[column.key])}
                    code={employee.currency}
                  />
                )}
              </td>
            ))}
            {onRowAction && (
              <td className="px-3 py-3.5 text-right">
                <button
                  type="button"
                  aria-label={`Actions for ${employee.name}`}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) =>
                    onRowAction(
                      employee,
                      event.currentTarget.getBoundingClientRect(),
                    )
                  }
                  className="inline-flex">
                  <DotsIcon />
                </button>
              </td>
            )}
          </tr>
        ))}
        {!loading && employees.length === 0 && (
          <tr>
            <td
              colSpan={columns.length + (onRowAction ? 1 : 0)}
              className="px-5 py-6 text-center text-[#8B83A4]">
              No employees found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);
