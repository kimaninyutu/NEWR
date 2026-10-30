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
