import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { parseISO } from "date-fns";
import { BackArrowIcon } from "@/components/shared/icons";
import { ReadError } from "@/components/shared/read-error";
import type {
  PayrollCalendarPeriod,
  PayrollSchedule,
} from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../../common/payroll-loading";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { payrollRoutes, payRunsTabState } from "../../../routes";
import { CalendarGrid } from "./calendar-grid";
import { calendarMarks, calendarMonth } from "./calendar-marks";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface PayRunCalendarViewProps {
  schedule: PayrollSchedule;
  schedulePath: string;
}

/** The month grid, opening on the month of the schedule's next pay day. */
const PayRunCalendarView = ({ schedule, schedulePath }: PayRunCalendarViewProps) => {
  const navigate = useNavigate();
  const [opening] = useState(() =>
    schedule.next_run ? parseISO(schedule.next_run.pay_date) : new Date(),
  );
  const year = opening.getFullYear();
  const [month, setMonth] = useState(opening.getMonth());
  const calendar = usePayrollRead<{ periods: PayrollCalendarPeriod[] }>(
    `${schedulePath}/calendar`,
    { month: calendarMonth(year, month) },
  );

  return (
    <section className="space-y-5 py-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate(payrollRoutes.home, { state: payRunsTabState })}>
          <BackArrowIcon />
        </button>
        <h1 className="body-md-semibold text-[#1D1A27]">{schedule.name}</h1>
      </div>

      <div className=" p-4 sm:p-6">
        <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center">
          <span />
          <p className="text-center body-sm-semibold text-[#1D1A27]">
            {MONTHS[month]} {year}
          </p>
          <select
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
            aria-label="Select month"
            className="ml-auto h-9 rounded border border-[#DFDFEA] bg-white px-3 body-xs text-[#363146] focus:outline-none">
            {MONTHS.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {calendar.error ? (
          <ReadError error={calendar.error} onRetry={calendar.reload} />
        ) : (
          <CalendarGrid
            year={year}
            month={month}
            marks={calendarMarks(calendar.data?.periods ?? [], year, month)}
          />
        )}

        <div className="mt-5 flex items-center gap-6 body-xs text-[#514A68]">
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 bg-[#8B83A4]" />
            Pay Cycle Start
          </span>
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 bg-[#4A3FC0]" />
            Pay Day
          </span>
        </div>
      </div>
    </section>
  );
};

/** Standalone screen at `/payroll/pay-runs/:scheduleId/calendar`. */
export const PayRunCalendar = () => {
  const { scheduleId = "" } = useParams();
  const schedulePath = `schedules/${encodeURIComponent(scheduleId)}`;
  const read = usePayrollRead<{ schedule: PayrollSchedule }>(schedulePath);

  if (read.error) return <ReadError error={read.error} onRetry={read.reload} />;
  if (!read.data) return <PayrollLoading label="Loading pay run calendar" />;
  return <PayRunCalendarView schedule={read.data.schedule} schedulePath={schedulePath} />;
};
