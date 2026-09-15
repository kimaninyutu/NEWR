import { Link } from "react-router";
import { format, isValid } from "date-fns";
import type { DashboardTransaction as DashboardTransactionData } from "@/utils/lib/types/dashboard.types";
import {
  formatDashboardMoney,
  humanizeDashboardValue,
} from "../dashboard-formatters";

interface DashboardTransactionProps {
  transactions: DashboardTransactionData[];
  loading: boolean;
}

const STATUS_CLASSES: Record<string, string> = {
  completed: "text-(--color-text-success) font-semibold",
  cancelled: "text-(--color-text-error) font-semibold",
  failed: "text-(--color-text-error) font-semibold",
  pending: "text-(--color-text-warning) font-semibold",
  processing: "text-(--color-text-warning) font-semibold",
};

const TYPE_LABELS: Record<string, string> = {
  credit: "Deposit",
  deposit: "Deposit",
  debit: "Withdrawal",
  withdrawal: "Withdrawal",
  transfer: "Transfer",
  exchange: "Currency Swap",
  swap: "Currency Swap",
};

const getTransactionLabel = (transaction: DashboardTransactionData) => {
  if (transaction.source_currency && transaction.destination_currency) {
    return `${transaction.source_currency} → ${transaction.destination_currency}`;
  }

  return (
    TYPE_LABELS[transaction.type.toLowerCase()] ??
    transaction.description ??
    humanizeDashboardValue(transaction.type)
  );
};

const formatTransactionDate = (createdAt: string) => {
  const date = new Date(createdAt);
  return isValid(date) ? format(date, "dd/MM/yy") : "—";
};

const TableSkeleton = () => (
  <table className="min-w-full text-center border-collapse">
    <thead>
      <tr className="bg-[#F8FAFC]">
        {["Date", "Transaction", "Amount", "Status"].map((heading) => (
          <th
            key={heading}
            className="px-4 py-3 body-sm font-medium text-(--color-text-body)">
            {heading}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {[1, 2, 3, 4, 5].map((row) => (
        <tr key={row} className={row % 2 === 0 ? "bg-[#F8FAFC]" : "bg-white"}>
          {[1, 2, 3, 4].map((cell) => (
            <td key={cell} className="px-4 py-3">
              <div className="h-4 w-16 bg-[#EEEEF4] rounded animate-pulse mx-auto" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const DashboardTransaction = ({
  transactions,
  loading,
}: DashboardTransactionProps) => {
  return (
    <div className="flex-1 w-full h-fit flex flex-col gap-4 rounded bg-white p-6">
      <div className="flex items-center justify-between">
        <p className="body-md font-semibold text-(--color-text-heading)">
          Recent Transactions
        </p>

        <Link to="/transactions" className="text-(--color-text-active)">
          View all
        </Link>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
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
          <table className="min-w-full text-center border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="px-4 py-3 body-sm font-medium text-(--color-text-body) rounded-l">
                  Date
                </th>
                <th className="px-4 py-3 body-sm font-medium text-(--color-text-body)">
                  Transaction
                </th>
                <th className="px-4 py-3 body-sm font-medium text-(--color-text-body)">
                  Amount
                </th>
                <th className="px-4 py-3 body-sm font-medium text-(--color-text-body) rounded-r">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => {
                const normalizedStatus = transaction.status.toLowerCase();

                return (
                  <tr
                    key={transaction.transaction_id}
                    className={`${
                      index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                    } transition-colors text-[#363146] text-base`}>
                    <td className="px-4 py-3 body-sm text-(--color-text-body)">
                      {formatTransactionDate(transaction.created_at)}
                    </td>
                    <td className="px-4 py-3 body-sm text-(--color-text-body)">
                      {getTransactionLabel(transaction)}
                    </td>
                    <td className="px-4 py-3 body-sm text-(--color-text-body)">
                      {formatDashboardMoney(
                        transaction.amount,
                        transaction.currency,
                      )}
                    </td>
                    <td
                      className={`px-4 py-3 body-sm ${STATUS_CLASSES[normalizedStatus] ?? ""}`}>
                      {humanizeDashboardValue(transaction.status)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default DashboardTransaction;
