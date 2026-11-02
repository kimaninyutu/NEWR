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
