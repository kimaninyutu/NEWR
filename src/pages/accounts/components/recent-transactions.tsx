/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import FormatCurrency from "@/components/shared/format-currency";
import type { Transaction } from "@/utils/lib/types/wallet.types";

interface RecentTransactionsProps {
  transactions: Transaction[];
  isLoading?: boolean;
  currency: string;
  onViewAll?: () => void;
  onRowClick?: (tx: Transaction) => void;
}

const STATUS_CLASSES: Record<string, string> = {
  completed: "text-(--color-text-success) font-medium",
  pending: "text-(--color-text-warning) font-medium",
  failed: "text-(--color-text-error) font-medium",
};

const formatDate = (iso: string) => {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getTransactionType = (tx: Transaction) => {
  const map: Record<string, string> = {
    credit: "Wallet Fund",
    debit: "Send Money",
    swap: "Currency Swap",
    transfer: "Transfer",
  };
  return map[tx.type] ?? tx.description ?? tx.type;
};

const TableSkeleton = () => (
  <table className="min-w-full text-left">
    <thead>
      <tr className="text-(--color-text-body) body-sm bg-[#F7F7F9] text-center">
        <th className="px-3 py-[10px] font-medium hidden sm:table-cell">
          Date
        </th>
        <th className="px-3 py-[10px] font-medium">Transaction</th>
        <th className="px-3 py-[10px] font-medium">Amount</th>
        <th className="px-3 py-[10px] font-medium">Status</th>
      </tr>
    </thead>
    <tbody>
      {[1, 2, 3, 4, 5].map((_, i) => (
        <tr
          key={i}
          className={`text-center ${i % 2 === 1 ? "bg-[#F7F7F9]" : ""}`}
        >
          <td className="px-3 py-[10px] hidden sm:table-cell">
            <div className="w-16 h-4 bg-gray-200 rounded animate-pulse mx-auto" />
          </td>
          <td className="px-3 py-[10px]">
            <div className="w-20 h-4 bg-gray-200 rounded animate-pulse mx-auto" />
          </td>
          <td className="px-3 py-[10px]">
            <div className="w-16 h-4 bg-gray-200 rounded animate-pulse mx-auto" />
          </td>
          <td className="px-3 py-[10px]">
            <div className="w-16 h-4 bg-gray-200 rounded animate-pulse mx-auto" />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

const RecentTransactions = ({
  transactions,
  isLoading,
  currency,
  onViewAll,
  onRowClick,
}: RecentTransactionsProps) => {
  const [_selected, setSelected] = useState<Transaction | null>(null);

  const handleRowClick = (tx: Transaction) => {
    setSelected(tx);
    onRowClick?.(tx);
  };

  return (
    <div className="rounded-[4px] border border-(--color-surface-page) bg-white p-[24px] flex-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="body-md font-semibold text-(--color-text-heading)">
          Recent Transactions
        </p>
        <button
          onClick={onViewAll}
          className="body-xs text-(--color-text-active) font-semibold cursor-pointer hover:underline"
        >
          View all
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        {isLoading ? (
          <TableSkeleton />
        ) : transactions.length === 0 ? (
          <div className="text-center py-10">
            <p className="body-sm text-(--color-text-caption)">
              No transactions yet
            </p>
            <p className="body-xs text-(--color-text-disabled) mt-1">
              Your transaction history will appear here
            </p>
          </div>
        ) : (
          <table className="min-w-full text-left">
            <thead>
              <tr className="text-(--color-text-body) body-sm bg-[#F7F7F9] text-center">
                <th className="px-3 py-[10px] font-medium hidden sm:table-cell">
                  Date
                </th>
                <th className="px-3 py-[10px] font-medium">Transaction</th>
                <th className="px-3 py-[10px] font-medium">Amount</th>
                <th className="px-3 py-[10px] font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="body-xs">
              {transactions.map((tx, i) => (
                <tr
                  key={tx.transaction_id}
                  onClick={() => handleRowClick(tx)}
                  className={`text-(--color-text-body) body-sm font-normal text-center cursor-pointer hover:bg-[#F7F7F9] transition-colors ${
                    i % 2 === 1 ? "bg-[#F7F7F9]" : ""
                  } `}
                >
                  <td className="px-3 py-[10px] hidden sm:table-cell">
                    {formatDate(tx.created_at)}
                  </td>
                  <td className="px-3 py-[10px]">{getTransactionType(tx)}</td>
                  <td className="px-3 py-[10px]">
                    <FormatCurrency amount={tx.amount} code={currency} />
                  </td>
                  <td
                    className={`px-3 py-[10px] capitalize ${STATUS_CLASSES[tx.status] ?? ""}`}
                  >
                    {tx.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default RecentTransactions;
