export const payrollRoutes = {
  home: "/payroll",
  editSchedule: "/payroll/pay-runs/:scheduleId/edit",
  calendar: "/payroll/pay-runs/:scheduleId/calendar",
  process: "/payroll/pay-runs/:scheduleId/process",
} as const;

const schedulePath = (scheduleId: string, page: "edit" | "calendar" | "process") =>
  `/payroll/pay-runs/${encodeURIComponent(scheduleId)}/${page}`;

export const editSchedulePath = (scheduleId: string) => schedulePath(scheduleId, "edit");
export const scheduleCalendarPath = (scheduleId: string) =>
  schedulePath(scheduleId, "calendar");
export const processSchedulePath = (scheduleId: string) => schedulePath(scheduleId, "process");

/** Navigation state that opens the Payroll page on the Pay Runs tab. */
export const payRunsTabState = { tab: "payrun" } as const;
