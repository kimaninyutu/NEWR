export interface CalendarCell {
  day: number;
  /** False for the muted days of the previous and next month. */
  inMonth: boolean;
}

/** Monday-first columns: Monday is 0, Sunday is 6. */
const mondayFirstWeekday = (date: Date) => (date.getDay() + 6) % 7;

/**
 * Whole Monday-to-Sunday weeks covering a month, with each date under its
 * real weekday. Days before the 1st and after the last day come from the
 * neighbouring months.
 */
export const calendarCells = (year: number, month: number): CalendarCell[] => {
  const leading = mondayFirstWeekday(new Date(year, month, 1));
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - leading + 1;
    if (day < 1) return { day: daysInPreviousMonth + day, inMonth: false };
    if (day > daysInMonth) return { day: day - daysInMonth, inMonth: false };
    return { day, inMonth: true };
  });
};
