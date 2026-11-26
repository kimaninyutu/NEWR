import { format, parseISO } from "date-fns";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { LoadingStatus, ShimmerBar } from "../../common/shimmer";

interface UpcomingPayDaysProps {
  /** Undefined while the schedules load. */
  schedules: PayrollSchedule[] | undefined;
  onOpenPayRuns: () => void;
}

/** The panel drawn entirely in shimmer while the schedules load. */
export const UpcomingPayDaysShimmer = () => (
  <aside className="h-fit border border-[#EEEEF4] bg-white p-4">
    <LoadingStatus label="Loading upcoming pay days" />
    <div aria-hidden="true">
      <ShimmerBar className="h-4 w-32" />
      <div className="mt-4 space-y-3">
        {[0, 1].map((placeholder) => (
          <div key={placeholder} className="space-y-2 border border-[#EEEEF4] p-3">
            <ShimmerBar className="h-4 w-28" />
            <ShimmerBar className="h-3 w-16" />
            <ShimmerBar className="mt-3 h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  </aside>
);

/** Each schedule's next pay day, soonest first. */
export const UpcomingPayDays = ({ schedules, onOpenPayRuns }: UpcomingPayDaysProps) => {
  if (!schedules) return <UpcomingPayDaysShimmer />;

  const upcoming = schedules
    .flatMap((schedule) => (schedule.next_run ? [{ schedule, run: schedule.next_run }] : []))
    .sort((a, b) => a.run.pay_date.localeCompare(b.run.pay_date));

  return (
    <aside className="border border-[#EEEEF4] bg-white p-4 h-fit">
      <h2 className="body-sm-semibold text-[#1D1A27]">Upcoming Pay Days</h2>
      <div className="mt-4 space-y-3">
        {upcoming.map(({ schedule, run }) => (
          <button
            type="button"
            onClick={onOpenPayRuns}
            key={schedule.schedule_id}
            className="block w-full border border-[#EEEEF4] p-3 text-left hover:border-[#3C329D]">
            <p className="body-xs-semibold text-[#363146]">{schedule.name}</p>
            <p className="mt-1 body-xs text-[#514A68]">
              {schedule.employee_count} {schedule.employee_count === 1 ? "Employee" : "Employees"}
            </p>
            <p className="mt-3 body-xs-semibold text-[#3C329D]">
              {format(parseISO(run.pay_date), "MMMM do")}
            </p>
          </button>
        ))}
        {upcoming.length === 0 && (
          <p className="body-xs text-[#8B83A4]">No pay days scheduled</p>
        )}
      </div>
    </aside>
  );
};
