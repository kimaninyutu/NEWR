import { useState } from "react";
import { useNavigate } from "react-router";
import { BackArrowIcon } from "@/components/shared/icons";
import { payRunCalendarMonth, payRunSchedule } from "../data";
import { CalendarGrid } from "./calendar-grid";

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

/** Standalone screen at `/payroll/pay-runs/calendar`. */
export const PayRunCalendar = () => {
  const navigate = useNavigate();
  const [month, setMonth] = useState(payRunCalendarMonth.month);

  const marks =
    month === payRunCalendarMonth.month ? payRunCalendarMonth.marks : {};

  return (
    <section className="space-y-5 py-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate("/payroll", { state: { tab: "payrun" } })}>
          <BackArrowIcon />
        </button>
        <h1 className="body-md-semibold text-[#1D1A27]">
          {payRunSchedule.name}
        </h1>
      </div>

      <div className=" p-4 sm:p-6">
        <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center">
          <span />
          <p className="text-center body-sm-semibold text-[#1D1A27]">
            {MONTHS[month]} {payRunCalendarMonth.year}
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

        <CalendarGrid
          year={payRunCalendarMonth.year}
          month={month}
          marks={marks}
        />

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
