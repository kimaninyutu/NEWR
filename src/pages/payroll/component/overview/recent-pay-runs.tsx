import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { useState } from "react";

const payRuns = [
  [
    "Bi-weekly Schedule",
    "01/03/26 - 15/03/26",
    "15/03/26",
    "Processed",
    "text-[#3C329D]",
  ],
  [
    "Monthly Schedule",
    "01/03/26 - 30/03/26",
    "30/03/26",
    "Skipped",
    "text-[#514A68]",
  ],
  [
    "Weekly Schedule",
    "01/03/26 - 07/03/26",
    "07/03/26",
    "Cancelled",
    "text-[#E34343]",
  ],
  [
    "Quarterly Schedule",
    "01/01/26 - 30/03/26",
    "30/03/26",
    "Completed",
    "text-[#078900]",
  ],
] as const;

export const RecentPayRuns = () => {
  const [search, setSearch] = useState("");

  return (
    <article className="border border-[#EEEEF4] bg-white p-4">
      <h2 className="body-sm-semibold text-[#1D1A27]">Recent Pay Run</h2>
      <div className="flex items-center gap-3">
        <div className="w-full sm:w-[273px] h-10 rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search employees"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-full text-sm text-[#514A68] focus:outline-none"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-[9px] rounded text-[#363146] bg-[#EEEEF4] transition-colors">
          <FilterIcon />
          Filter
        </button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-y-2 text-left body-xs">
          <thead className="text-[#514A68]">
            <tr>
              <th className="px-3 py-1 font-medium">Name</th>
              <th className="px-3 py-1 font-medium">Pay Cycle</th>
              <th className="px-3 py-1 font-medium">Pay Day</th>
              <th className="px-3 py-1 font-medium">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {payRuns.map(([name, cycle, day, status, colour]) => (
              <tr key={name} className="bg-[#F8FAFC]">
                <td className="px-3 py-3 text-[#363146]">{name}</td>
                <td className="px-3 py-3 text-[#363146]">{cycle}</td>
                <td className="px-3 py-3 text-[#363146]">{day}</td>
                <td className={`px-3 py-3 ${colour}`}>{status}</td>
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
