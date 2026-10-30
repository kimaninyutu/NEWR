import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  setDate,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";

export function getPayRatePeriodLabel(
  data: Partial<
    Pick<
      ContractorFullType,
      "payment_contract_type" | "pay_frequency" | "rate_type"
    >
  >,
) {
  const frequencyUnit: Record<string, string> = {
    weekly: "week",
    biweekly: "two weeks",
    semimonthly: "half-month",
    monthly: "month",
  };
  const rateUnit: Record<string, string> = {
    hourly: "hour",
    daily: "day",
    weekly: "week",
    monthly: "month",
    fixed: "contract",
  };
  return data.payment_contract_type === "fixed"
    ? frequencyUnit[data.pay_frequency ?? ""] ?? "pay period"
    : rateUnit[data.rate_type ?? ""] ?? "hour";
}

export function getPaymentSummary(
  data: Partial<
    Omit<
      ContractorFullType,
      "agreement_signature" | "devices" | "additional_documents"
    >
  >,
) {
  const ref = parseISO(data.first_payment_date || data.start_date || "");
  const rate = Number((data.pay_rate || "").replace(/,/g, "")) || 0;
  const frequency = data.pay_frequency;
  const cycle = Number.isNaN(ref.getTime())
    ? null
    : frequency === "weekly"
      ? {
          start: startOfWeek(ref, { weekStartsOn: 1 }),
          end: endOfWeek(ref, { weekStartsOn: 1 }),
        }
      : frequency === "biweekly"
        ? {
            start: startOfWeek(ref, { weekStartsOn: 1 }),
            end: addDays(startOfWeek(ref, { weekStartsOn: 1 }), 13),
          }
        : frequency === "semimonthly"
          ? ref.getDate() <= 15
            ? { start: startOfMonth(ref), end: setDate(ref, 15) }
            : { start: setDate(ref, 16), end: endOfMonth(ref) }
          : { start: startOfMonth(ref), end: endOfMonth(ref) };
  const daysPerWeek =
    data.working_days === "every_day"
      ? 7
      : data.working_days === "six_days"
        ? 6
        : 5;
  const isWorkday = (date: Date) =>
    daysPerWeek === 7 ||
    (date.getDay() !== 0 && (daysPerWeek === 6 || date.getDay() !== 6));
  const contractStart = parseISO(data.start_date || "");
  const contractEnd = parseISO(
    (data.engagement_type === "project_based"
      ? data.expected_completion_date
      : data.engagement_type === "ongoing"
        ? ""
        : data.end_date) || "",
  );
  const rangeStart =
    cycle &&
    !Number.isNaN(contractStart.getTime()) &&
    contractStart > cycle.start
      ? contractStart
      : cycle?.start;
  const rangeEnd =
    cycle && !Number.isNaN(contractEnd.getTime()) && contractEnd < cycle.end
      ? contractEnd
      : cycle?.end;
  const totalDays = cycle
    ? eachDayOfInterval(cycle).filter(isWorkday).length
    : 0;
  const workingDays =
    rangeStart && rangeEnd && rangeStart <= rangeEnd
      ? eachDayOfInterval({ start: rangeStart, end: rangeEnd }).filter(
          isWorkday,
        ).length
      : 0;
  const hoursPerDay = Number(data.working_hours_per_week || 0) / daysPerWeek;
  const calculated = !cycle
    ? 0
    : data.rate_type === "hourly"
      ? rate * hoursPerDay * workingDays
      : data.rate_type === "daily"
        ? rate * workingDays
        : data.rate_type === "weekly"
          ? (rate / daysPerWeek) * workingDays
          : data.rate_type === "monthly"
            ? totalDays
              ? (rate / totalDays) * workingDays
              : 0
            : rate;
  const amount =
    data.first_payment_amount_type === "custom"
      ? Number((data.custom_payment_amount || "").replace(/,/g, "")) || 0
      : data.first_payment_amount_type === "full"
        ? rate
        : calculated;
  return {
    cycle,
    workingDays,
    totalDays,
    amount,
    calculated,
    requiresHours:
      data.rate_type === "hourly" && (!hoursPerDay || !data.working_days),
    dateRange:
      rangeStart && rangeEnd && rangeStart <= rangeEnd
        ? `${format(rangeStart, "do MMM")} – ${format(rangeEnd, "do MMM yyyy")}`
        : "",
    currencyAmount: `${data.pay_rate_currency || "CAD"} ${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
  };
}
