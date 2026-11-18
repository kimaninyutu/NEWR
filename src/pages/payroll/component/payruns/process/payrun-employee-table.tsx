import { Fragment, useState } from "react";
import { ChevronDownIcon } from "@/components/shared/icons";
import { CountryFlag } from "../../../common/country-flag";
import { formatMoney } from "../../../common/format-money";
import type { PayrunEmployee } from "./data";
import { EmployeePayBreakdown } from "./employee-pay-breakdown";

interface PayrunEmployeeTableProps {
  employees: PayrunEmployee[];
  payDate: string;
  onAddAdjustment: (employee: PayrunEmployee) => void;
  onSkip: (employee: PayrunEmployee) => void;
}

const COLUMNS = ["Employee", "Gross pay", "Country", "Deductions", "Net Pay", "Cost (USD)"];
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
  employees,
  payDate,
  onAddAdjustment,
  onSkip,
}: PayrunEmployeeTableProps) => {
  const [country, setCountry] = useState(ALL_COUNTRIES);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const countries = [...new Set(employees.map((employee) => employee.country))];
  const visibleEmployees =
    country === ALL_COUNTRIES
      ? employees
      : employees.filter((employee) => employee.country === country);

  const toggleExpanded = (id: string) =>
    setExpandedId((current) => (current === id ? null : id));

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
      <CountryFilter countries={countries} value={country} onChange={setCountry} />

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-center body-sm">
          <thead className="bg-[#F8FAFC] text-[#363146]">
            <tr>
              {COLUMNS.map((column) => (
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
            {visibleEmployees.map((employee, index) => {
              const isExpanded = expandedId === employee.id;
              const isStriped = index % 2 === 1 && !isExpanded;

              return (
                <Fragment key={employee.id}>
                  <tr
                    className={`text-[#363146] ${isStriped ? "bg-[#F8FAFC]" : "bg-white"} ${
                      isExpanded ? "border-b border-[#EEEEF4]" : ""
                    }`}>
                    <td className="px-3 py-4">{employee.name}</td>
                    <td className="px-3 py-4">{formatMoney(employee.gross, employee.currency)}</td>
                    <td className="px-3 py-4">
                      <span className="inline-flex items-center gap-2">
                        <CountryFlag code={employee.flag} />
                        {employee.country}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {formatMoney(employee.deductions, employee.currency)}
                    </td>
                    <td className="px-3 py-4">{formatMoney(employee.netPay, employee.currency)}</td>
                    <td className="px-3 py-4">{formatMoney(employee.costUsd, "USD")}</td>
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`Pay breakdown for ${employee.name}`}
                        onClick={() => toggleExpanded(employee.id)}
                        className={`inline-flex transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                        <ChevronDownIcon />
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={COLUMNS.length + 1} className="text-left">
                        <EmployeePayBreakdown
                          employee={employee}
                          payDate={payDate}
                          onAddAdjustment={() => onAddAdjustment(employee)}
                          onSkip={() => onSkip(employee)}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {visibleEmployees.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="py-6 text-[#8B83A4]">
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
