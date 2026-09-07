import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { useState } from "react";

const payRuns = [
  {
    id: 1,
    name: "Weekly Schedule",
    cycle: "01/03/26 - 07/03/26",
    day: "07/03/26",
    status: "Processed",
  },
  {
    id: 2,
    name: "Monthly Schedule",
    cycle: "01/03/26 - 30/03/26",
    day: "30/03/26",
    status: "Skipped",
  },
  {
    id: 3,
    name: "Weekly Schedule",
    cycle: "01/03/26 - 07/03/26",
    day: "07/03/26",
    status: "Cancelled",
  },
  {
    id: 4,
    name: "Quarterly Schedule",
    cycle: "01/01/26 - 30/03/26",
    day: "30/03/26",
    status: "Completed",
  },
];

const columns = [
  { key: "name", label: "Name" },
  { key: "pay-cycle", label: "Pay Cycle" },
  { key: "pay-day", label: "Pay Day" },
  { key: "status", label: "Status" },
] as const;

export const RecentPayRuns = () => {
  const [search, setSearch] = useState("");

  return (
    <article className="border border-[#EEEEF4] bg-white p-4">
      <h2 className="body-sm-semibold text-[#1D1A27]">Recent Pay Run</h2>
      <div className="flex items-center gap-3">
        <div className="h-9 w-[363px] rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search pay run"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-full text-sm text-[#514A68] focus:outline-none"
          />
        </div>
        <button
          className="flex items-center gap-2 px-3 h-9 rounded text-[#363146] bg-[#EEEEF4] transition-colors"
          type="button">
          <FilterIcon />
          Filter
        </button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-y-2 text-left body-xs">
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
            {payRuns.map((payrun, index) => (
              <tr
                key={payrun.id}
                className={`cursor-pointer ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                } transition-colors text-[#363146] text-base`}>
                <td className="px-3 py-3 text-[#363146]">{payrun.name}</td>
                <td className="px-3 py-3 text-[#363146]">{payrun.cycle}</td>
                <td className="px-3 py-3 text-[#363146]">{payrun.day}</td>
                <td className={`px-3 py-3 `}>{renderStatus(payrun.status)}</td>
                <td className="px-3 py-3 text-lg font-bold leading-none text-[#514A68]">
                  ···
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
};

const renderStatus = (status: string) => {
  switch (status) {
    case "Processed":
      return <span className="text-[#3C329D]">{status}</span>;
    case "Skipped":
      return <span className="text-[#514A68]">{status}</span>;
    case "Cancelled":
      return <span className="text-[#E34343]">{status}</span>;
    case "Completed":
      return <span className="text-[#078900]">{status}</span>;
    default:
      return <span>{status}</span>;
  }
};
