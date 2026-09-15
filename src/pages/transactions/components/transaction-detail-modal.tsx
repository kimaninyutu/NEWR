import { useEffect, useRef, useState } from "react";
import type { Transaction } from "@/utils/lib/types/transaction.types";
import { CopyIcon } from "@/components/shared/icons";
import {
  formatDetailDate,
  formatDetailTime,
  getPaymentMethod,
  getStatusClass,
  getTransactionAmount,
  getTransactionTotalFees,
  truncateId,
} from "../transaction-utils";
import Button from "@/components/shared/form/button";
import { useToast } from "@/utils/hooks/useToast";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function TransactionDetailModal({
  transaction,
  onClose,
}: TransactionDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { showError, showSuccess } = useToast();

  useEffect(() => {
    if (!transaction) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const focusable =
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [transaction, onClose]);

  if (!transaction) return null;

  const copied = copiedId === transaction.transaction_id;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(transaction.transaction_id);
      setCopiedId(transaction.transaction_id);
      showSuccess("Transaction Id copied");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showError("Failed to copied");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-detail-title"
        tabIndex={-1}
        className="w-full max-w-md rounded-xl bg-white shadow-xl p-8 focus:outline-none"
        onClick={(e) => e.stopPropagation()}>
        <h2
          id="transaction-detail-title"
          className="h6 font-bold text-(--color-text-heading) mb-8">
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
            <span className="flex items-center gap-1.5">
              <span
                className="body-sm font-medium text-(--color-text-body)"
                title={transaction.transaction_id}>
                {truncateId(transaction.transaction_id)}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy transaction ID"
                aria-label={
                  copied ? "Transaction ID copied" : "Copy full transaction ID"
                }
                className="text-(--color-text-caption) hover:text-(--color-text-body) transition-colors cursor-pointer">
                <CopyIcon />
              </button>
              {copied && (
                <span className="body-xs text-(--color-text-caption)">
                  Copied!
                </span>
              )}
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
          <Button onClick={onClose} className="flex-1">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
