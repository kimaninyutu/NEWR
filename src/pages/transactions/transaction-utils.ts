import { format } from "date-fns";
import type { Transaction } from "@/utils/lib/types/transaction.types";

export const getStatusClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return "text-[#078900]";
    case "pending":
      return "text-[#DA6D1F]";
    case "failed":
      return "text-[#F04C4C]";
    default:
      return "text-gray-500";
  }
};

export const formatMoney = (amount: string, currency: string) => {
  const num = parseFloat(amount);
  if (isNaN(num)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(num);
};

export const getTransactionAmount = (transaction: Transaction) =>
  formatMoney(transaction.amount, transaction.currency);

export const getTransactionTotalFees = (transaction: Transaction) =>
  formatMoney(transaction.total_fees, transaction.currency);

export const getTransactionTypeLabel = (transaction: Transaction) => {
  if (transaction.type.startsWith("swap") && transaction.wallet) {
    return `${transaction.currency} → ${transaction.wallet.currency}`;
  }
  return transaction.type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const getPaymentMethod = (transaction: Transaction) => {
  if (transaction.payout_method) return transaction.payout_method;
  if (transaction.wallet?.currency) return `${transaction.wallet.currency} Wallet`;
  return "—";
};

export const truncateId = (id: string) => {
  if (!id) return "—";
  return id.length > 16 ? `${id.slice(0, 16)}....` : id;
};

export const formatTableDate = (dateString: string) =>
  dateString ? format(new Date(dateString), "dd/MM/yy") : "—";

export const formatDetailTime = (dateString: string) =>
  dateString ? format(new Date(dateString), "HH:mm") : "—";

export const formatDetailDate = (dateString: string) =>
  dateString ? format(new Date(dateString), "MMM d, yyyy") : "—";
