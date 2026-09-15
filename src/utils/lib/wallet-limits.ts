import type { TransactionLimits } from "@/utils/lib/types/wallet.types";

export const getAmountLimitError = (
  amount: number,
  limits: TransactionLimits | undefined,
  currency: string,
  actionLabel: "transfer" | "swap" = "transfer",
): string | null => {
  if (!limits || !amount) return null;

  const {
    min_transaction_amount,
    max_transaction_amount,
    daily_remaining,
    weekly_remaining,
    monthly_remaining,
  } = limits;

  if (Number(min_transaction_amount) > 0 && amount < Number(min_transaction_amount)) {
    return `Minimum ${actionLabel} amount is ${min_transaction_amount} ${currency}`;
  }
  if (Number(max_transaction_amount) > 0 && amount > Number(max_transaction_amount)) {
    return `Maximum ${actionLabel} amount is ${max_transaction_amount} ${currency}`;
  }
  if (Number(daily_remaining) >= 0 && amount > Number(daily_remaining)) {
    return `This exceeds your daily remaining limit of ${daily_remaining} ${currency}`;
  }
  if (Number(weekly_remaining) >= 0 && amount > Number(weekly_remaining)) {
    return `This exceeds your weekly remaining limit of ${weekly_remaining} ${currency}`;
  }
  if (Number(monthly_remaining) >= 0 && amount > Number(monthly_remaining)) {
    return `This exceeds your monthly remaining limit of ${monthly_remaining} ${currency}`;
  }
  return null;
};
