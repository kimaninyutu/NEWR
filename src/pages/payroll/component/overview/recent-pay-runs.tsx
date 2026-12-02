import { ReadError } from "@/components/shared/read-error";
import type { PayrollRunListItem, PayrollRunsPage } from "@/utils/lib/types/payroll.types";
import { runCycle, runStatusColor, shortDate } from "../../common/pay-run-display";
import { ListFilters } from "../../common/list-filters";
import { LoadingStatus } from "../../common/shimmer";
import { ShimmerRows } from "../../common/shimmer-rows";
import { useSearchedPages } from "../../common/use-searched-pages";
import { useStatusLabels } from "../../common/use-status-labels";

interface RecentPayRunsProps {
  /** "View all": the full history lives on the Pay Runs tab. */
  onViewAll: () => void;
}

const LIMIT = 5;

const columns = ["Name", "Pay Cycle", "Pay Day", "Status"] as const;

const rowShade = (index: number) => (index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white");

const RunRows = ({
  runs,
  statusLabel,
}: {
  runs: PayrollRunListItem[];
  statusLabel: (status: string) => string;
}) =>
  runs.map((run, index) => (
    <tr key={run.run_id} className={`${rowShade(index)} text-[#363146] text-base`}>
      <td className="px-3 py-3">{run.schedule.name}</td>
      <td className="px-3 py-3">{runCycle(run)}</td>
      <td className="px-3 py-3">{shortDate(run.pay_date)}</td>
      <td className={`px-3 py-3 ${runStatusColor(run.status)}`}>
        {statusLabel(run.status)}
      </td>
    </tr>
  ));

const EmptyRow = () => (
  <tr>
    <td colSpan={columns.length} className="px-5 py-6 text-center text-[#8B83A4]">
      <div className="flex flex-col items-center justify-center gap-2">
        <img src="/assets/wallet-icon.svg" alt="No pay runs found" className="mb-4 w-25" />
        <p>No pay runs found</p>
      </div>
    </td>
  </tr>
);

/** The latest pay runs, searchable by schedule name and filterable by status. */
export const RecentPayRuns = ({ onViewAll }: RecentPayRunsProps) => {
  const { read: runs, loading, filters } = useSearchedPages<PayrollRunsPage>("runs", LIMIT);
  const statuses = useStatusLabels("run_statuses");

  return (
    <article className="border border-[#EEEEF4] bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="body-sm-semibold text-[#1D1A27]">Recent Pay Run</h2>
        <button
          type="button"
          onClick={onViewAll}
          className="body-xs-semibold text-[#3C329D]"
        >
          View all
        </button>
      </div>
      <ListFilters placeholder="Search pay run" statuses={statuses.options} {...filters} />

      {runs.error ? (
        <ReadError error={runs.error} onRetry={runs.reload} />
      ) : (
        <div className="mt-3 overflow-x-auto">
          {loading && (
            <LoadingStatus label="Loading recent pay runs" />
          )}
          <table
            aria-busy={loading}
            className="w-full min-w-[560px] border-separate border-spacing-y-2 text-left body-xs"
          >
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
              {loading ? (
                <ShimmerRows rows={LIMIT} columns={columns.length} />
              ) : runs.data?.runs.length ? (
                <RunRows runs={runs.data.runs} statusLabel={statuses.label} />
              ) : (
                <EmptyRow />
              )}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};
