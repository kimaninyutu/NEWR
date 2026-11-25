export const payrollRoutes = {
  home: "/payroll",
  editSchedule: "/payroll/pay-runs/:scheduleId/edit",
  calendar: "/payroll/pay-runs/:scheduleId/calendar",
} as const;

const schedulePath = (scheduleId: string, page: "edit" | "calendar") =>
  `/payroll/pay-runs/${encodeURIComponent(scheduleId)}/${page}`;

export const editSchedulePath = (scheduleId: string) => schedulePath(scheduleId, "edit");
export const scheduleCalendarPath = (scheduleId: string) =>
  schedulePath(scheduleId, "calendar");

/** Navigation state that opens the Payroll page on the Pay Runs tab. */
export const payRunsTabState = { tab: "payrun" } as const;
