import { SearchIcon } from "@/components/shared/icons";
import { useState } from "react";

import { Table, type Column } from "@/components/shared/table";

interface PayRun {
  id: string;
  name: string;
  payCycle: string;
  payDay: string;
  status: "Processed" | "Skipped" | "Cancelled" | "Completed";
}

const payRuns: PayRun[] = [
  { id: "bi-weekly", name: "Bi-weekly Schedule", payCycle: "01/03/26 - 15/03/26", payDay: "15/03/26", status: "Processed" },
  { id: "monthly", name: "Monthly Schedule", payCycle: "01/03/26 - 30/03/26", payDay: "30/03/26", status: "Skipped" },
  { id: "weekly", name: "Weekly Schedule", payCycle: "01/03/26 - 07/03/26", payDay: "07/03/26", status: "Cancelled" },
  { id: "quarterly", name: "Quarterly Schedule", payCycle: "01/01/26 - 30/03/26", payDay: "30/03/26", status: "Completed" },
];

const statusClass: Record<PayRun["status"], string> = { Processed: "text-[#3C329D]", Skipped: "text-[#514A68]", Cancelled: "text-[#E34343]", Completed: "text-[#078900]" };

const columns: Column<PayRun>[] = [
  { header: "Name", accessor: "name" },
  { header: "Pay Cycle", accessor: "payCycle" },
  { header: "Pay Day", accessor: "payDay" },
  { header: "Status", render: (payRun) => <span className={statusClass[payRun.status]}>{payRun.status}</span> },
  { header: "", render: () => <span className="text-lg font-bold leading-none text-[#514A68]">···</span> },
];

const FilterIcon = () => <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4"><path d="M2 4h12M4.5 8h7M6.5 12h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>;

export const RecentPayRuns = () => {
  const [search, setSearch] = useState("");
  const matchingPayRuns = payRuns.filter((payRun) => payRun.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <article className="border border-[#EEEEF4] bg-white p-4">
      <h2 className="body-sm-semibold text-[#1D1A27]">Recent Pay Run</h2>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-10 w-full rounded border border-[#EEEEF4] bg-white px-3 sm:w-[273px]">
          <label className="flex h-full items-center gap-2"><SearchIcon /><input type="text" placeholder="Search pay run" value={search} onChange={(event) => setSearch(event.target.value)} className="h-full w-full bg-transparent text-sm text-[#514A68] outline-none" /></label>
        </div>
        <button type="button" className="flex items-center gap-2 rounded bg-[#EEEEF4] px-3 py-[9px] body-xs text-[#363146] transition-colors hover:bg-[#DFDFEA]"><FilterIcon />Filter</button>
      </div>
      <Table columns={columns} data={matchingPayRuns} keyExtractor={(payRun) => payRun.id} className="mt-3 body-xs" />
    </article>
  );
};
