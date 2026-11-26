import { useState } from "react";
import { format } from "date-fns";
import { CloseIcon, SkipIcon } from "@/components/shared/icons";
import { Pagination } from "@/components/shared/pagination";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollRunListItem, PayrollRunsPage } from "@/utils/lib/types/payroll.types";
import {
  RUN_STATUS_OPTIONS,
  runCycle,
  runStatusColor,
  runStatusLabel,
  shortDate,
} from "../../../common/pay-run-display";
import { ListFilters } from "../../../common/list-filters";
import { RowActionMenu, type RowActionItem } from "../../../common/row-action-menu";
import { LoadingStatus } from "../../../common/shimmer";
import { ShimmerRows } from "../../../common/shimmer-rows";
import { useSearchedPages } from "../../../common/use-searched-pages";
import { displayDate } from "../schedule-view";
import { useRunActions, type RunRef } from "../use-run-actions";

const LIMIT = 10;

const columns = ["Name", "Pay Cycle", "Pay Day", "Status", ""] as const;

const toRunRef = (run: PayrollRunListItem): RunRef => ({
  runId: run.run_id,
  period: `${displayDate(run.period_start)} - ${displayDate(run.period_end)}`,
  cutOffDate: displayDate(run.cut_off_date),
});

interface PayRunHistoryTableProps {
  /** Every action moves a schedule on: re-read the tab. */
  onRunChanged: () => void;
}

/**
 * Every pay run, newest first. The upcoming run can be skipped or cancelled,
 * and a cancelled run reopened until its cut-off day ends.
 */
export const PayRunHistoryTable = ({ onRunChanged }: PayRunHistoryTableProps) => {
  const { read: runs, loading, filters, setPage } = useSearchedPages<PayrollRunsPage>(
    "runs",
    LIMIT,
  );
  const runActions = useRunActions(onRunChanged);
  const [menu, setMenu] = useState<{ run: PayrollRunListItem; rect: DOMRect } | null>(null);
  const today = format(new Date(), "yyyy-MM-dd");

  const actionsFor = (run: PayrollRunListItem): RowActionItem[] => {
    const ref = toRunRef(run);
    if (run.status === "scheduled")
      return [
        {
          key: "skip",
          label: "Skip pay run",
          icon: <SkipIcon color="#514A68" />,
          onClick: () => runActions.skip(ref),
        },
        {
          key: "cancel",
          label: "Cancel pay run",
          icon: <CloseIcon />,
          danger: true,
          onClick: () => runActions.cancel(ref),
        },
      ];
    if (run.status === "cancelled" && today <= run.cut_off_date)
      return [{ key: "reopen", label: "Reopen pay run", onClick: () => runActions.reopen(ref) }];
    return [];
  };

  const page = runs.data?.pagination;

  return (
    <div className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
      <h2 className="mb-5 body-sm-semibold text-[#1D1A27]">Pay Runs</h2>
      <ListFilters
        placeholder="Search pay run"
        statuses={RUN_STATUS_OPTIONS}
        {...filters}
      />

      {runs.error ? (
        <ReadError error={runs.error} onRetry={runs.reload} />
      ) : (
        <div className="mt-3 overflow-x-auto">
          {loading && <LoadingStatus label="Loading pay run history" />}
          <table
            aria-busy={loading}
            className="w-full min-w-[560px] border-collapse text-left body-xs"
          >
            <thead className="bg-[#F8FAFC] text-base font-medium text-[#363146]">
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
              ) : (
                runs.data?.runs.map((run) => {
                  const actions = actionsFor(run);
                  const cycle = runCycle(run);
                  return (
                    <tr
                      key={run.run_id}
                      className="border-b border-[#EEEEF4] text-base text-[#363146]"
                    >
                      <td className="px-5 py-3.5">{run.schedule.name}</td>
                      <td className="px-3 py-3.5">{cycle}</td>
                      <td className="px-3 py-3.5">{shortDate(run.pay_date)}</td>
                      <td
                        className={`px-3 py-3.5 ${runStatusColor(run.status)}`}
                      >
                        {runStatusLabel(run.status)}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        {actions.length > 0 && (
                          <button
                            type="button"
                            aria-label={`Actions for ${run.schedule.name} ${cycle}`}
                            onMouseDown={(event) => event.stopPropagation()}
                            onClick={(event) => {
                              const rect =
                                event.currentTarget.getBoundingClientRect();
                              setMenu((current) =>
                                current?.run.run_id === run.run_id
                                  ? null
                                  : { run, rect },
                              );
                            }}
                            className="inline-flex text-lg leading-none text-[#514A68]"
                          >
                            &#8943;
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
              {!loading && runs.data?.runs.length === 0 && (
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

      {page && page.total_pages > 1 && (
        <Pagination
          currentPage={page.page}
          totalPages={page.total_pages}
          onPageChange={setPage}
        />
      )}

      {menu && (
        <RowActionMenu
          anchorRect={menu.rect}
          onClose={() => setMenu(null)}
          items={actionsFor(menu.run)}
        />
      )}
    </div>
  );
};
