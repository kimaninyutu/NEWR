import type { PayRunCalendarMark } from "../data";

interface CalendarGridProps {
  year: number;
  /** 0-indexed month. */
  month: number;
  marks: Record<number, PayRunCalendarMark>;
}

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Stylised single-month grid: the 1st always sits in the Monday column and
 * trailing cells spill into the next month (muted), matching the design.
 */
export const CalendarGrid = ({ year, month, marks }: CalendarGridProps) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil(daysInMonth / 7) * 7;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px] overflow-hidden rounded border border-[#E4E4EE] bg-white">
        {/* Weekday header: hairline rules, no gaps */}
        <div className="grid grid-cols-7 h-[96px] text-base font-semibold text-[#1D1A27]">
          {WEEKDAYS.map((day, index) => (
            <div
              key={day}
              className={`border-b border-[#E4E4EE] py-4 text-center body-md flex items-center justify-center text-[#514A68] ${
                index < WEEKDAYS.length - 1 ? "border-r border-[#E4E4EE]" : ""
              }`}>
              {day}
            </div>
          ))}
        </div>

        {/* Day cells: filled tiles separated by white gaps */}
        <div className="grid grid-cols-7 gap-1.5 p-1.5">
          {Array.from({ length: totalCells }, (_, index) => {
            const dayNumber = index + 1;
            const inMonth = dayNumber <= daysInMonth;
            const label = inMonth ? dayNumber : dayNumber - daysInMonth;
            const mark = inMonth ? marks[dayNumber] : undefined;

            return (
              <div
                key={index}
                className={`h-[96px]  px-2.5 py-2 body flex items-center justify-center ${
                  mark === "pay-day"
                    ? "bg-[#3C329D] text-white"
                    : mark === "cycle-start"
                      ? "bg-[#8B83A4] text-white"
                      : inMonth
                        ? "bg-[#EEEEF4] text-[#363146]"
                        : "bg-[#F6F6FA] text-[#B7B2C7]"
                }`}>
                {pad(label)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
