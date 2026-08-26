import type { Transaction } from "@/utils/lib/types/transaction.types";
import {
  formatDetailDate,
  formatDetailTime,
  getPaymentMethod,
  getStatusClass,
  getTransactionAmount,
  getTransactionTotalFees,
  truncateId,
} from "../transaction-utils";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export default function TransactionDetailModal({
  transaction,
  onClose,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl bg-white shadow-xl p-8"
        onClick={(e) => e.stopPropagation()}>
        <h2 className="h6 font-bold text-(--color-text-heading) mb-8">
          Transaction Details
        </h2>

        <div className="border border-gray-200 rounded-lg my-8">
          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">Amount</span>
            <span className="body-sm font-medium text-(--color-text-heading)">
              {getTransactionAmount(transaction)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">Status</span>
            <span
              className={`body-sm font-medium ${getStatusClass(transaction.status)}`}>
              {transaction.status.charAt(0).toUpperCase() +
                transaction.status.slice(1)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">
              Transaction ID
            </span>
            <span className="body-sm font-medium text-(--color-text-body)">
              {truncateId(transaction.transaction_id)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">
              Transaction Type
            </span>
            <span className="body-sm font-medium text-(--color-text-body) capitalize">
              {transaction.type.replace(/_/g, " ")}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">Fees</span>
            <span className="body-sm font-medium text-(--color-text-heading)">
              {getTransactionTotalFees(transaction)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">
              Payment Method
            </span>
            <span className="body-sm font-medium text-(--color-text-body)">
              {getPaymentMethod(transaction)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">
              Recipient
            </span>
            <span className="body-sm font-medium text-(--color-text-body)">
              {transaction.recipient || "-"}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">Time</span>
            <span className="body-sm font-medium text-(--color-text-body)">
              {formatDetailTime(transaction.created_at)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">Date</span>
            <span className="body-sm font-medium text-(--color-text-body)">
              {formatDetailDate(transaction.created_at)}
            </span>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 body-sm font-semibold text-(--color-text-body) hover:bg-gray-200 transition-colors">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
