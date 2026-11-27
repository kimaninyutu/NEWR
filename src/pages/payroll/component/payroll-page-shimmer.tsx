import type { JSX } from "react";
import { LoadingStatus, ShimmerBar, StatCardShimmer } from "../common/shimmer";
import { ShimmerRows } from "../common/shimmer-rows";
import { UpcomingPayDaysShimmer } from "./overview/upcoming-pay-days";
import { UpcomingPayRunShimmer } from "./overview/upcoming-pay-run";
import type { PayrollTab } from "./payroll-tabs";
import { ActivePayRunCardShimmer } from "./payruns/components/active-pay-run-card-shimmer";
import { ReportCharts } from "./reports/payroll-reports";

const TABLE_COLUMNS = 4;
const TABLE_ROWS = 5;

/** A table card drawn entirely in shimmer: title, filters and rows. */
const TableCardShimmer = () => (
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

const StatCardsShimmer = ({ count, className }: { count: number; className: string }) => (
  <section className={className}>
    {Array.from({ length: count }, (_, card) => (
      <StatCardShimmer key={card} />
    ))}
  </section>
);

const OverviewShimmer = () => (
  <div className="space-y-4 pt-5">
    <StatCardsShimmer count={4} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" />
    <UpcomingPayRunShimmer />
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
      <TableCardShimmer />
      <UpcomingPayDaysShimmer />
    </section>
  </div>
);

const PayRunsShimmer = () => (
  <section className="space-y-6 py-6">
    <div className="flex items-center justify-between gap-4">
      <h1 className="body-md-semibold text-[#1D1A27]">Active Pay Runs</h1>
      <ShimmerBar className="h-10 w-32" />
    </div>
    <ActivePayRunCardShimmer />
    <TableCardShimmer />
  </section>
);

const PaymentsShimmer = () => (
  <div className="space-y-6 py-5">
    <StatCardsShimmer count={3} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" />
    <TableCardShimmer />
  </div>
);

const ReportsShimmer = () => (
  <div className="space-y-8 py-8">
    <ReportCharts report={undefined} currency={undefined} year={new Date().getFullYear()} />
    <TableCardShimmer />
  </div>
);

const TAB_SHIMMERS: Record<PayrollTab, () => JSX.Element> = {
  overview: OverviewShimmer,
  payrun: PayRunsShimmer,
  payments: PaymentsShimmer,
  reports: ReportsShimmer,
};

/**
 * The open tab, in shimmer, under the real tabs while the Payroll page checks
 * whether setup is done, so it is never a bare spinner. Each tab's shape
 * matches what that tab shows while it loads its own data.
 */
export const PayrollPageShimmer = ({ tab }: { tab: PayrollTab }) => {
  const TabShimmer = TAB_SHIMMERS[tab];
  return (
    <>
      <LoadingStatus label="Loading payroll" />
      <TabShimmer />
    </>
  );
};
