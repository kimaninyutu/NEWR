import { format, parseISO } from "date-fns";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";

interface UpcomingPayDaysProps {
  schedules: PayrollSchedule[];
  onOpenPayRuns: () => void;
}

/** Each schedule's next pay day, soonest first. */
export const UpcomingPayDays = ({ schedules, onOpenPayRuns }: UpcomingPayDaysProps) => {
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
