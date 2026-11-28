import { Fragment, useState } from "react";
import { ChevronDownIcon } from "@/components/shared/icons";
import type { PayrollRunItem } from "@/utils/lib/types/payroll.types";
import { CountryFlag } from "../../../common/country-flag";
import { formatMoney } from "../../../common/format-money";
import { runItemName } from "../schedule-view";
import { EmployeePayBreakdown } from "./employee-pay-breakdown";
import { countryName, employeeDeductions, type PayrunRow } from "./process-view";

interface PayrunEmployeeTableProps {
  rows: PayrunRow[];
  walletCurrency: string;
  payDate: string;
  /** For the hire the item pays; items without one cannot be adjusted. */
  onAddAdjustment: (hireId: string) => void;
  onSkip: (item: PayrollRunItem) => void;
  onInclude: (item: PayrollRunItem) => void;
}

const ALL_COUNTRIES = "all";

const CountryFilter = ({
  countries,
  value,
  onChange,
}: {
  countries: string[];
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className="relative inline-flex items-center">
    <span className="sr-only">Filter by country</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 cursor-pointer appearance-none rounded bg-[#EEEEF4] pl-3 pr-9 body-xs text-[#363146] outline-none">
      <option value={ALL_COUNTRIES}>All Countries</option>
      {countries.map((country) => (
        <option key={country} value={country}>
          {country}
        </option>
      ))}
    </select>
    <span className="pointer-events-none absolute right-3">
      <ChevronDownIcon />
    </span>
  </label>
);

export const PayrunEmployeeTable = ({
  rows,
  walletCurrency,
  payDate,
  onAddAdjustment,
  onSkip,
  onInclude,
}: PayrunEmployeeTableProps) => {
  const [country, setCountry] = useState(ALL_COUNTRIES);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const countryOf = (row: PayrunRow) => countryName(row.item.employee?.country ?? null);
  const countries = [...new Set(rows.map(countryOf))];
  const visibleRows =
    country === ALL_COUNTRIES ? rows : rows.filter((row) => countryOf(row) === country);
  const columns = ["Employee", "Gross pay", "Country", "Deductions", "Net Pay", `Cost (${walletCurrency})`];

  const toggleExpanded = (id: string) =>
    setExpandedId((current) => (current === id ? null : id));

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
      <CountryFilter countries={countries} value={country} onChange={setCountry} />

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-center body-sm">
          <thead className="bg-[#F8FAFC] text-[#363146]">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-3 py-3 font-medium">
                  {column}
                </th>
              ))}
              <th className="w-12">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, index) => {
              const { item } = row;
              const name = runItemName(item);
              const code = item.employee?.country ?? null;
              const hireId = item.employee?.hire_id;
              const isExpanded = expandedId === item.item_id;
              const isStriped = index % 2 === 1 && !isExpanded;
              const skipped = item.status === "skipped";

              return (
                <Fragment key={item.item_id}>
                  <tr
                    className={`text-[#363146] ${isStriped ? "bg-[#F8FAFC]" : "bg-white"} ${
                      isExpanded ? "border-b border-[#EEEEF4]" : ""
                    } ${skipped ? "opacity-50" : ""}`}>
                    <td className="px-3 py-4">
                      <span className="inline-flex items-center gap-2">
                        {name}
                        {skipped && (
                          <span className="rounded bg-[#EEEEF4] px-2 py-0.5 body-xs text-[#514A68]">
                            Skipped
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {formatMoney(Number(item.totals.gross), item.currency)}
                    </td>
                    <td className="px-3 py-4">
                      <span className="inline-flex items-center gap-2">
                        <CountryFlag code={code} />
                        {countryOf(row)}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {formatMoney(employeeDeductions(item.totals), item.currency)}
                    </td>
                    <td className="px-3 py-4">
                      {formatMoney(Number(item.totals.net), item.currency)}
                    </td>
                    <td className="px-3 py-4">
                      {row.cost === undefined ? "—" : formatMoney(row.cost, walletCurrency)}
                    </td>
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`Pay breakdown for ${name}`}
                        onClick={() => toggleExpanded(item.item_id)}
                        className={`inline-flex transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                        <ChevronDownIcon />
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={columns.length + 1} className="text-left">
                        <EmployeePayBreakdown
                          row={row}
                          walletCurrency={walletCurrency}
                          payDate={payDate}
                          onAddAdjustment={hireId ? () => onAddAdjustment(hireId) : undefined}
                          onSkip={() => onSkip(item)}
                          onInclude={() => onInclude(item)}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="py-6 text-[#8B83A4]">
                  No employees in this pay run
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </article>
  );
};
