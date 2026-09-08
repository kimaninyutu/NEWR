import { useState } from "react";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { payRunHistory, type PayRunHistoryStatus } from "../data";

const columns = [
  { key: "name", label: "Name" },
  { key: "cycle", label: "Pay Cycle" },
  { key: "payDay", label: "Pay Day" },
  { key: "status", label: "Status" },
] as const;

const statusColor: Record<PayRunHistoryStatus, string> = {
  Processed: "text-[#3C329D]",
  Skipped: "text-[#514A68]",
  Cancelled: "text-[#E34343]",
  Completed: "text-[#078900]",
};

export const PayRunHistoryTable = () => {
  const [search, setSearch] = useState("");

  const rows = payRunHistory.filter((row) =>
    row.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="border border-[#EEEEF4] bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-9 max-w-[363px] flex-1 items-center gap-2 rounded border border-[#EEEEF4] px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search pay run"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-full w-full text-sm text-[#514A68] focus:outline-none"
          />
        </div>
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded bg-[#EEEEF4] px-3 text-[#363146]">
          <FilterIcon />
          Filter
        </button>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left body-xs">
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
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-[#EEEEF4] text-base text-[#363146]">
                <td className="px-5 py-3.5">{row.name}</td>
                <td className="px-3 py-3.5">{row.cycle}</td>
                <td className="px-3 py-3.5">{row.payDay}</td>
                <td className={`px-3 py-3.5 ${statusColor[row.status]}`}>
                  {row.status}
                </td>
                <td className="px-3 py-3.5 text-right text-lg leading-none text-[#514A68]">
                  &#8943;
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-6 text-center text-[#8B83A4]">
                  No pay runs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
