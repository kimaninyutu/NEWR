import { Link } from "react-router";
import type { Transaction } from "@/utils/lib/types/transaction.types";
import {
  formatTableDate,
  getTransactionAmount,
  getTransactionTypeLabel,
} from "@/pages/transactions/transaction-utils";

interface RecentTransactionsProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onRowClick?: (tx: Transaction) => void;
}

const STATUS_CLASSES: Record<string, string> = {
  completed: "text-(--color-text-success) font-medium",
  pending: "text-(--color-text-warning) font-medium",
  failed: "text-(--color-text-error) font-medium",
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
          className={`text-center ${i % 2 === 1 ? "bg-[#F7F7F9]" : ""}`}>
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
  onRowClick,
}: RecentTransactionsProps) => {
  return (
    <div className="rounded-[4px] border border-(--color-surface-page) bg-white p-[24px] flex-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="body-md font-semibold text-(--color-text-heading)">
          Recent Transactions
        </p>
        <Link to="/transactions" className="text-(--color-text-active)">
          View all
        </Link>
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
                  onClick={() => onRowClick?.(tx)}
                  className={`text-(--color-text-body) body-xs font-normal text-center cursor-pointer hover:bg-[#F7F7F9] transition-colors ${
                    i % 2 === 1 ? "bg-[#F7F7F9]" : ""
                  } `}>
                  <td className="px-3 py-[10px] hidden sm:table-cell">
                    {formatTableDate(tx.created_at)}
                  </td>
                  <td className="px-3 py-[10px]">
                    {getTransactionTypeLabel(tx)}
                  </td>
                  <td className="px-3 py-[10px]">{getTransactionAmount(tx)}</td>
                  <td
                    className={`px-3 py-[10px] capitalize ${STATUS_CLASSES[tx.status] ?? ""}`}>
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
