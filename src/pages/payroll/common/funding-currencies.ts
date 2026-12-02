import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";

/**
 * Wallet currencies by how many schedules they fund, most first: the first is
 * the business's main payroll currency.
 */
export const fundingCurrencies = (schedules: PayrollSchedule[]) => {
  const counts = new Map<string, number>();
  for (const { wallet } of schedules)
    if (wallet) counts.set(wallet.currency, (counts.get(wallet.currency) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a).map(([currency]) => currency);
};
