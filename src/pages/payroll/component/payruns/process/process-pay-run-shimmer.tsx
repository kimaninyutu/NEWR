import { BackArrowIcon } from "@/components/shared/icons";
import { LoadingStatus, ShimmerBar, StatCardShimmer } from "../../../common/shimmer";
import { ShimmerRows } from "../../../common/shimmer-rows";
import { payrunEmployeeColumns } from "./process-view";

const STAT_CARDS = 4;
const EMPLOYEE_ROWS = 5;
const FX_ROWS = 3;

/**
 * Process Pay Run while the run loads and is priced: the back button and the
 * employee table's headers are real; the schedule, totals, rows and rates are
 * shimmer.
 */
export const ProcessPayRunShimmer = ({ onBack }: { onBack: () => void }) => {
  const columns = payrunEmployeeColumns();

  return (
    <section className="space-y-6 py-6">
      <LoadingStatus label="Loading pay run" />
      <header className="space-y-2">
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Back to pay runs" onClick={onBack}>
            <BackArrowIcon />
          </button>
          <ShimmerBar className="h-6 w-48" />
        </div>
        <ShimmerBar className="ml-10 h-4 w-72" />
      </header>

      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: STAT_CARDS }, (_, card) => (
          <StatCardShimmer key={card} />
        ))}
      </div>

      <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
        <ShimmerBar className="h-9 w-48" />
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-center body-sm">
            <thead className="bg-[#F8FAFC] text-[#363146]">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-3 py-3 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody aria-hidden="true">
              <ShimmerRows rows={EMPLOYEE_ROWS} columns={columns.length} />
            </tbody>
          </table>
        </div>
      </article>

      <article className="bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ShimmerBar className="h-5 w-24" />
          <ShimmerBar className="h-9 w-40" />
        </div>
        <div aria-hidden="true" className="mt-6 space-y-4">
          {Array.from({ length: FX_ROWS }, (_, row) => (
            <div key={row} className="flex justify-between gap-4">
              <ShimmerBar className="h-4 w-24" />
              <ShimmerBar className="h-4 w-32" />
              <ShimmerBar className="h-4 w-24" />
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};
