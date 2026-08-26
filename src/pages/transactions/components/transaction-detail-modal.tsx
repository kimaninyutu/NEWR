import { useState } from "react";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { transactionService } from "@/api/services/transaction.service";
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
  const businessId = useSelector(selectBusinessId) as string;
  const [isDownloading, setIsDownloading] = useState(false);

  if (!transaction) return null;

  const downloadReceipt = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const res = await transactionService.generateReceipt(
        businessId,
        transaction.transaction_id,
      );
      const a = document.createElement("a");
      a.href = res.data.data.url;
      a.download = `receipt-${transaction.transaction_id}.pdf`;
      a.target = "_blank";
      a.rel = "noopener";
      a.click();
    } catch (err) {
      console.error("Failed to generate receipt:", err);
    } finally {
      setIsDownloading(false);
    }
  };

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
            <span className="body-sm text-(--color-text-caption)">
              Amount
            </span>
            <span className="body-sm font-medium text-(--color-text-heading)">
              {getTransactionAmount(transaction)}
            </span>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="body-sm text-(--color-text-caption)">
              Status
            </span>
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
          <button
            onClick={downloadReceipt}
            disabled={isDownloading}
            className="flex-1 rounded-lg bg-[#3C329D] px-4 py-2.5 body-sm font-semibold text-white hover:bg-[#282170] transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
            {isDownloading ? "Generating..." : "Download Receipt"}
          </button>
        </div>
      </div>
    </div>
  );
}
