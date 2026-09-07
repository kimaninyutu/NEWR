import { DotsIcon } from "@/components/shared/icons";
import type { Employee } from "./data";

interface EmployeeTableProps {
  employees: Employee[];
  onRowAction?: (employee: Employee) => void;
}

const columns = [
  { key: "name", label: "Name" },
  { key: "gross", label: "Gross" },
  { key: "benefits", label: "Benefits" },
  { key: "tax", label: "Tax" },
  { key: "deductions", label: "Deductions" },
  { key: "netPay", label: "Net Pay" },
] as const;

export const EmployeeTable = ({ employees, onRowAction }: EmployeeTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[680px] border-separate border-spacing-y-1.5 text-left body-xs">
      <thead className="text-[#363146] font-medium text-base bg-[#F8FAFC]">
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
          <th />
        </tr>
      </thead>
      <tbody>
        {employees.map((employee, index) => (
          <tr
            key={employee.id}
            className={`${onRowAction ? "cursor-pointer" : ""} ${
              index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
            } transition-colors text-[#363146] text-base`}>
            {columns.map((column) => (
              <td
                key={column.key}
                className={`py-3 ${column.key === "name" ? "px-5" : "px-3"}`}>
                {employee[column.key]}
              </td>
            ))}
            <td className="px-3 py-3 text-right">
              <button
                type="button"
                aria-label={`Actions for ${employee.name}`}
                onClick={() => onRowAction?.(employee)}
                className="ml-auto flex">
                <DotsIcon />
              </button>
            </td>
          </tr>
        ))}
        {employees.length === 0 && (
          <tr>
            <td
              colSpan={columns.length + 1}
              className="px-5 py-6 text-center text-[#8B83A4]">
              No employees found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);
