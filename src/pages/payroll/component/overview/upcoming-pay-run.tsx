import { format, parseISO } from "date-fns";
import Button from "@/components/shared/form/button";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { LoadingStatus, ShimmerBar } from "../../common/shimmer";
import { CutOffPeriod } from "./cut-off-period";
import { cutOffCountdown, soonestRun } from "./overview-view";

interface UpcomingPayRunProps {
  /** Undefined while the schedules load. */
  schedules: PayrollSchedule[] | undefined;
  now: Date;
  onOpenPayRuns: () => void;
}

/** The section drawn entirely in shimmer while the schedules load. */
export const UpcomingPayRunShimmer = () => (
  <section className="flex flex-col gap-3 border border-[#EEEEF4] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
    <LoadingStatus label="Loading upcoming pay run" />
    <div aria-hidden="true" className="flex flex-col gap-3">
      <ShimmerBar className="h-4 w-36" />
      <ShimmerBar className="h-6 w-64" />
      <ShimmerBar className="h-4 w-80" />
    </div>
    <div aria-hidden="true" className="flex flex-col gap-2">
      <ShimmerBar className="h-4 w-24" />
      <div className="flex gap-4">
        {[0, 1, 2].map((unit) => (
          <div key={unit} className="flex flex-col items-center gap-1">
            <ShimmerBar className="h-7 w-8" />
            <ShimmerBar className="h-3 w-12" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

/** The run paid first across schedules, counting down to its cut-off. */
export const UpcomingPayRun = ({ schedules, now, onOpenPayRuns }: UpcomingPayRunProps) => {
  if (!schedules) return <UpcomingPayRunShimmer />;
  const schedule = soonestRun(schedules);
  const run = schedule?.next_run;

  if (!schedule || !run) {
    return (
      <section className="flex flex-col gap-3 border border-[#EEEEF4] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="body-md-semibold text-[#1D1A27]">Upcoming Pay Run</p>
          <p className="body-sm text-[#363146]">No upcoming pay run</p>
        </div>
        <Button className="normal-case" size="SMALL" onClick={onOpenPayRuns}>
          Go to Pay Runs
        </Button>
      </section>
    );
  }

  const countdown = cutOffCountdown(run.cut_off_date, now);
  const notice = run.overdue
    ? "Pay date passed — process this pay run now."
    : countdown
      ? `Please make all necessary changes before ${format(parseISO(run.cut_off_date), "MMMM do")} (Cut off period)`
      : "Cut-off passed — process now so pay isn't late";

  return (
    <section className="border border-[#EEEEF4] bg-white px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="body-md-semibold text-[#1D1A27]">Upcoming Pay Run</p>
          <h2 className="mt-1 h5 text-[#1D1A27]">
            {format(parseISO(run.pay_date), "MMMM yyyy")} - {schedule.name}
          </h2>
          <p
            className={`mt-1 body-sm font-normal ${
              countdown && !run.overdue ? "text-[#363146]" : "text-[#E34343]"
            }`}>
            {notice}
          </p>
        </div>
        {countdown && !run.overdue && <CutOffPeriod {...countdown} />}
      </div>
    </section>
  );
};
