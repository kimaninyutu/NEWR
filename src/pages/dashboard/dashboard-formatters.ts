import { differenceInCalendarDays, parseISO } from "date-fns";

/** "5 Days", "1 Day", "Today", or "Overdue" once a pay date ("2027-02-28") has passed. */
export const formatDaysUntil = (date: string, today: Date = new Date()) => {
  const days = differenceInCalendarDays(parseISO(date), today);
  if (days < 0) return "Overdue";
  if (days === 0) return "Today";
  return `${days} ${days === 1 ? "Day" : "Days"}`;
};

export const parseDashboardAmount = (amount: string | number | null | undefined) => {
  const value = Number(amount ?? 0);
  return Number.isFinite(value) ? value : 0;
};

export const formatDashboardMoney = (
  amount: string | number | null | undefined,
  currency = "USD",
  compact = false,
) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: compact ? 1 : 2,
  }).format(parseDashboardAmount(amount));

export const formatDashboardPeriod = (period: string) => {
  const match = /^(\d{4})-(\d{2})$/.exec(period);
  if (!match) return period;

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export const formatDashboardChange = (change: number | null | undefined) => {
  if (change === null || change === undefined || !Number.isFinite(change)) {
    return undefined;
  }

  const sign = change > 0 ? "+" : "";
  return `${sign}${change.toLocaleString("en-US", { maximumFractionDigits: 2 })}% vs last month`;
};

export const getChangeType = (change: number | null | undefined) => {
  if (change === null || change === undefined || change === 0) return "neutral" as const;
  return change > 0 ? ("positive" as const) : ("negative" as const);
};

export const humanizeDashboardValue = (value: string) =>
  value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

