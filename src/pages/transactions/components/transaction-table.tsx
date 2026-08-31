import type { Transaction } from "@/utils/lib/types/transaction.types";
import {
  formatTableDate,
  getStatusClass,
  getTransactionAmount,
  getTransactionTypeLabel,
} from "../transaction-utils";

interface TransactionTableProps {
  transactions: Transaction[];
  loading: boolean;
  onSelect: (transaction: Transaction) => void;
}

const TableSkeleton = () => (
  <>
    <div className="hidden sm:block overflow-x-auto">
      <table className="min-w-full text-left">
        <thead>
          <tr className="text-(--color-text-body) body-sm bg-[#F7F7F9]">
            <th className="px-3 py-[10px] font-medium">Date</th>
            <th className="px-3 py-[10px] font-medium">Transaction</th>
            <th className="px-3 py-[10px] font-medium">Amount</th>
            <th className="px-3 py-[10px] font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4].map((row) => (
            <tr key={row} className={row % 2 === 0 ? "bg-[#F7F7F9]" : ""}>
              {[1, 2, 3, 4].map((col) => (
                <td key={col} className="px-3 py-[10px]">
                  <div className="h-8 bg-gray-200 rounded animate-pulse" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="sm:hidden divide-y divide-gray-100">
      {[1, 2, 3].map((row) => (
        <div key={row} className="py-4 space-y-3">
          {[1, 2, 3, 4].map((col) => (
            <div key={col} className="flex justify-between">
              <div className="w-20 h-3.5 bg-gray-200 rounded animate-pulse" />
              <div className="w-24 h-3.5 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
          <div className="w-full h-8 bg-gray-100 rounded animate-pulse mt-2" />
        </div>
      ))}
    </div>
  </>
);

const EmptyState = () => (
  <div className="text-center py-10">
    <img
      src="/assets/notransaction.png"
      className="w-[177px] h-[156px] mx-auto mb-3"
      alt="No transactions"
    />
    <p className="body-sm text-(--color-text-caption)">No transactions yet</p>
    <p className="body-xs text-(--color-text-disabled) mt-1">
      Your transaction history will appear here
    </p>
  </div>
);

export default function TransactionTable({
  transactions,
  loading,
  onSelect,
}: TransactionTableProps) {
  if (loading) return <TableSkeleton />;
  if (transactions.length === 0) return <EmptyState />;

  return (
    <>
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="text-(--color-text-body) body-sm bg-[#F7F7F9]">
              <th className="px-3 py-[10px] font-medium">Date</th>
              <th className="px-3 py-[10px] font-medium">Transaction</th>
              <th className="px-3 py-[10px] font-medium">Amount</th>
              <th className="px-3 py-[10px] font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction, i) => (
              <tr
                key={transaction.transaction_id}
                onClick={() => onSelect(transaction)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(transaction);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View transaction ${getTransactionTypeLabel(transaction)}`}
                className={`text-(--color-text-body) body-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-body) focus-visible:ring-inset ${
                  i % 2 === 1 ? "bg-[#F7F7F9]" : ""
                }`}>
                <td className="px-3 py-[10px]">
                  {formatTableDate(transaction.created_at)}
                </td>
                <td className="px-3 py-[10px]">
                  {getTransactionTypeLabel(transaction)}
                </td>
                <td className="px-3 py-[10px]">
                  {getTransactionAmount(transaction)}
                </td>
                <td
                  className={`px-3 py-[10px] font-medium ${getStatusClass(transaction.status)}`}>
                  {transaction.status.charAt(0).toUpperCase() +
                    transaction.status.slice(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sm:hidden divide-y divide-gray-100">
        {transactions.map((transaction) => (
          <div key={transaction.transaction_id} className="py-4 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="body-sm text-(--color-text-caption)">
                Amount
              </span>
              <span className="body-sm font-semibold text-(--color-text-heading)">
                {getTransactionAmount(transaction)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="body-sm text-(--color-text-caption)">
                Transaction
              </span>
              <span className="body-sm text-(--color-text-body)">
                {getTransactionTypeLabel(transaction)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="body-sm text-(--color-text-caption)">
                Date
              </span>
              <span className="body-sm text-(--color-text-body)">
                {formatTableDate(transaction.created_at)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="body-sm text-(--color-text-caption)">
                Status
              </span>
              <span
                className={`body-sm font-medium ${getStatusClass(transaction.status)}`}>
                {transaction.status.charAt(0).toUpperCase() +
                  transaction.status.slice(1)}
              </span>
            </div>

            <button
              onClick={() => onSelect(transaction)}
              className="w-full mt-1 py-2 border border-gray-200 rounded-lg body-sm text-(--color-text-body) hover:bg-gray-50 transition-colors">
              View
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
