import { Link } from "react-router";
import { DotsIcon } from "@/components/shared/icons";

interface DashboardTransactionRow {
  id: string;
  date: string;
  transaction: string;
  amount: string;
  status: "Completed" | "Cancelled" | "Pending";
}

interface DashboardTransactionProps {
  transactions?: DashboardTransactionRow[];
  onClick?: (transaction: DashboardTransactionRow) => void;
}

const transactions: DashboardTransactionRow[] = [
  { id: "1", date: "02/02/26", transaction: "Deposit", amount: "₦20,000", status: "Completed" },
  { id: "2", date: "16/01/26", transaction: "USD → NGN", amount: "$5,100", status: "Cancelled" },
  { id: "3", date: "20/05/25", transaction: "Withdrawal", amount: "$35,000", status: "Pending" },
  { id: "4", date: "20/05/25", transaction: "Deposit", amount: "£23,000", status: "Completed" },
  { id: "5", date: "20/05/25", transaction: "NGN → USD", amount: "₦12,500", status: "Pending" },
];

const STATUS_CLASSES: Record<DashboardTransactionRow["status"], string> = {
  Completed: "text-(--color-text-success) font-semibold",
  Cancelled: "text-(--color-text-error) font-semibold",
  Pending: "text-(--color-text-warning) font-semibold",
};

const DashboardTransaction = ({ onClick }: DashboardTransactionProps) => {
  return (
    <div className="flex-1 w-full h-fit flex flex-col gap-4 rounded bg-white p-6">
      <div className="flex items-center justify-between">
        <p className="body-md font-semibold text-(--color-text-heading)">
          Recent Transactions
        </p>
        <Link
          to="/transactions"
          className="body-xs text-(--color-text-active) font-semibold hover:underline">
          View all
        </Link>
      </div>

      <div className="overflow-x-auto">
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
              <th className="px-4 py-3 body-sm font-medium text-(--color-text-body)">
                Status
              </th>
              <th className="px-4 py-3 rounded-r"></th>
            </tr>
          </thead>
          <tbody className="">
            {transactions.map((tx, index) => (
              <tr
                key={tx.id}
                className={`${onClick ? "cursor-pointer" : ""} ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                } transition-colors text-[#363146] text-base`}>
                <td className="px-4 py-3 body-sm text-(--color-text-body)">
                  {tx.date}
                </td>
                <td className="px-4 py-3 body-sm text-(--color-text-body)">
                  {tx.transaction}
                </td>
                <td className="px-4 py-3 body-sm text-(--color-text-body)">
                  {tx.amount}
                </td>
                <td
                  className={`px-4 py-3 body-sm ${STATUS_CLASSES[tx.status]}`}>
                  {tx.status}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    aria-label="Transaction actions"
                    className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#F3F4F6] transition-colors mx-auto">
                    <DotsIcon />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DashboardTransaction;
