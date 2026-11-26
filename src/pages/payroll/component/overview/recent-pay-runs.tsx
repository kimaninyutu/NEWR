import { useState } from "react";
import { format, parseISO } from "date-fns";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { ReadError } from "@/components/shared/read-error";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import type {
  PayrollRunListItem,
  PayrollRunStatus,
} from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../common/payroll-loading";
import { usePayrollRead } from "../../common/use-payroll-read";
import { runStatusLabel } from "./overview-view";

interface RecentPayRunsProps {
  /** "View all": the full history lives on the Pay Runs tab. */
  onViewAll: () => void;
}

const LIMIT = 5;

const STATUSES: PayrollRunStatus[] = [
  "scheduled",
  "processing",
  "processed",
  "partially_failed",
  "completed",
  "skipped",
  "cancelled",
];

const STATUS_COLORS: Partial<Record<PayrollRunStatus, string>> = {
  processed: "text-[#3C329D]",
  skipped: "text-[#514A68]",
  cancelled: "text-[#E34343]",
  partially_failed: "text-[#E34343]",
  completed: "text-[#078900]",
};

const columns = ["Name", "Pay Cycle", "Pay Day", "Status"] as const;

const shortDate = (value: string) => format(parseISO(value), "dd/MM/yy");

/** The latest pay runs, searchable by schedule name and filterable by status. */
export const RecentPayRuns = ({ onViewAll }: RecentPayRunsProps) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const runs = usePayrollRead<{ runs: PayrollRunListItem[] }>("runs", {
    limit: LIMIT,
    search: debouncedSearch || undefined,
    status: status || undefined,
  });
  const loading = runs.loading || search.trim() !== debouncedSearch;

  return (
    <article className="border border-[#EEEEF4] bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="body-sm-semibold text-[#1D1A27]">Recent Pay Run</h2>
        <button
          type="button"
          onClick={onViewAll}
          className="body-xs-semibold text-[#3C329D]"
        >
          View all
        </button>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-9 w-[363px] rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search pay run"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full h-full text-sm text-[#514A68] focus:outline-none"
          />
        </div>
        <label className="relative flex items-center gap-2 px-3 h-9 rounded text-[#363146] bg-[#EEEEF4]">
          <FilterIcon />
          <span className="sr-only">Filter by status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-full cursor-pointer appearance-none bg-transparent text-sm outline-none"
          >
            <option value="">All statuses</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {runStatusLabel(value)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {runs.error ? (
        <ReadError error={runs.error} onRetry={runs.reload} />
      ) : loading ? (
        <PayrollLoading label="Loading recent pay runs" />
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-y-2 text-left body-xs">
            <thead className="text-[#363146] font-medium text-base bg-[#F8FAFC]">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    className={`py-3 font-medium ${column === "Name" ? "px-5" : "px-3"}`}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {runs.data?.runs.map((run, index) => (
                <tr
                  key={run.run_id}
                  className={`${
                    index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                  } text-[#363146] text-base`}
                >
                  <td className="px-3 py-3">{run.schedule.name}</td>
                  <td className="px-3 py-3">
                    {shortDate(run.period_start)} - {shortDate(run.period_end)}
                  </td>
                  <td className="px-3 py-3">{shortDate(run.pay_date)}</td>
                  <td
                    className={`px-3 py-3 ${STATUS_COLORS[run.status] ?? ""}`}
                  >
                    {runStatusLabel(run.status)}
                  </td>
                </tr>
              ))}
              {runs.data?.runs.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-5 py-6 text-center text-[#8B83A4]"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <img
                        src="/assets/wallet-icon.svg"
                        alt="No pay runs found"
                        className="mb-4 w-25"
                      />
                      <p>No pay runs found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};
