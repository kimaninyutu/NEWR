export const getHireInitials = (name?: string | null) =>
  (name ?? "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const PAY_PERIODS: Record<string, string> = {
  weekly: "week",
  biweekly: "two weeks",
  semimonthly: "half-month",
  monthly: "month",
};

// A fixed-rate amount is per pay frequency. A pay-as-you-go amount is per hour
// and ignores pay frequency.
export const getContractorRatePeriod = (
  contractType?: string | null,
  payFrequency?: string | null,
) =>
  contractType === "pay_as_you_go"
    ? "hour"
    : (PAY_PERIODS[payFrequency ?? ""] ?? "pay period");

// A salaried employee's amount is the annual gross, whatever the pay frequency.
export const getHireRateLabel = (
  workerType?: string | null,
  compensation?: {
    type?: string | null;
    contract_type?: string | null;
    pay_frequency?: string | null;
  } | null,
) =>
  workerType === "contractor"
    ? `Pay Rate per ${getContractorRatePeriod(compensation?.contract_type, compensation?.pay_frequency)}`
    : compensation?.type === "hourly"
      ? "Hourly Rate"
      : "Annual Salary";

// Amounts are shown with thousands separators so they read the same as the
// amount inputs ("USD 10,000", "USD 1,250.50"). Non-numeric values are shown
// as typed.
export const formatHireAmount = (
  currency?: string | null,
  value?: string | number | null,
) => {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(String(value).replaceAll(",", ""));
  const amount = Number.isFinite(number)
    ? number.toLocaleString("en-US", {
        minimumFractionDigits: Number.isInteger(number) ? 0 : 2,
        maximumFractionDigits: 2,
      })
    : String(value);
  return currency ? `${currency} ${amount}` : amount;
};

// "HH:mm" (24h, as the time inputs and the API use it) to "06:00 PM".
export const formatHireTime = (value?: string | null) => {
  if (!value || !/^\d{2}:\d{2}/.test(value)) return value ?? undefined;
  const hour = Number(value.slice(0, 2));
  return `${String(hour % 12 || 12).padStart(2, "0")}:${value.slice(3, 5)} ${hour >= 12 ? "PM" : "AM"}`;
};

// An end time earlier than the start time is an overnight shift.
export const isOvernightShift = (start?: string | null, end?: string | null) =>
  !!start && !!end && end < start;

export const formatHireEndTime = (
  start?: string | null,
  end?: string | null,
) => {
  const time = formatHireTime(end);
  return time && isOvernightShift(start, end) ? `${time} (next day)` : time;
};
