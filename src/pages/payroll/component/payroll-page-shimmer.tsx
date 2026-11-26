import { LoadingStatus, ShimmerBar, StatCardShimmer } from "../common/shimmer";
import { ShimmerRows } from "../common/shimmer-rows";
import { UpcomingPayDaysShimmer } from "./overview/upcoming-pay-days";
import { UpcomingPayRunShimmer } from "./overview/upcoming-pay-run";

const CARDS = 4;
const TABLE_COLUMNS = 4;
const TABLE_ROWS = 5;

/** The recent pay runs card drawn entirely in shimmer: title, filters and rows. */
const RecentPayRunsShimmer = () => (
  <article aria-hidden="true" className="border border-[#EEEEF4] bg-white p-4">
    <div className="mb-3 flex items-center justify-between">
      <ShimmerBar className="h-4 w-32" />
      <ShimmerBar className="h-3 w-14" />
    </div>
    <div className="flex gap-3">
      <ShimmerBar className="h-9 w-full max-w-[363px]" />
      <ShimmerBar className="h-9 w-28" />
    </div>
    <table className="mt-3 w-full">
      <tbody>
        <ShimmerRows rows={TABLE_ROWS} columns={TABLE_COLUMNS} />
      </tbody>
    </table>
  </article>
);

/**
 * The Overview, all in shimmer, under the real tabs while the Payroll page
 * checks whether setup is done, so it is never a bare spinner.
 */
export const PayrollPageShimmer = () => (
  <>
    <LoadingStatus label="Loading payroll" />
    <div className="space-y-4 pt-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: CARDS }, (_, card) => (
          <StatCardShimmer key={card} />
        ))}
      </section>
      <UpcomingPayRunShimmer />
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
        <RecentPayRunsShimmer />
        <UpcomingPayDaysShimmer />
      </section>
    </div>
  </>
);
