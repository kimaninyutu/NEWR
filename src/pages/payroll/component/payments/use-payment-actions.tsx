import { useState } from "react";
import { apiError } from "@/api/hooks/api-error";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollPayment } from "@/utils/lib/types/payroll.types";
import type { RowActionItem } from "../../common/row-action-menu";
import { formatMoney } from "../../common/format-money";
import { usePayrollApi } from "../../common/use-payroll-api";
import { ConfirmActionModal } from "../payruns/components/confirm-action-modal";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import { ReceiptIcon, RetryIcon, ViewIcon } from "./icons";
import { PaymentDetailModal } from "./payment-detail-modal";
import { employeeName } from "./payments-view";

/** Opens the receipt's short-lived link in a new tab. */
const openInNewTab = (url: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.click();
};

/**
 * A payout's row menu: every payout can be viewed, a failed one retried and a
 * completed one's receipt downloaded. A retry re-reads the list
 * (`onRetried`); a refused receipt leaves its reason in `receiptError`.
 */
export function usePaymentActions(onRetried: () => void) {
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const [receiptError, setReceiptError] = useState("");

  const retry = (payment: PayrollPayment) => {
    const path = `payments/${encodeURIComponent(payment.item_id)}`;
    const amount = formatMoney(Number(payment.amount), payment.currency, 2);
    openModal(
      <ConfirmActionModal
        title="Retry Payment"
        message={`Retry ${employeeName(payment)}'s ${amount} payment? It is paid again from your ${payment.currency} wallet.`}
        confirmLabel="Retry"
        onConfirm={() =>
          payroll.post(`${path}/retry`, undefined).then(() =>
            openModal(
              <PayrunStatusModal
                title="Payment Retried"
                message={`${employeeName(payment)}'s payment is on its way again.`}
                onDone={onRetried}
              />,
            ),
          )
        }
      />,
    );
  };

  const downloadReceipt = (payment: PayrollPayment) => {
    setReceiptError("");
    payroll
      .read<{ url: string }>(`payments/${encodeURIComponent(payment.item_id)}/receipt`)
      .then(
        ({ data }) => openInNewTab(data.data.url),
        (failure) => setReceiptError(apiError(failure)),
      );
  };

  const itemsFor = (payment: PayrollPayment): RowActionItem[] => [
    {
      key: "view",
      label: "View Payment",
      icon: <ViewIcon />,
      onClick: () => openModal(<PaymentDetailModal payment={payment} />),
    },
    ...(payment.status === "failed"
      ? [{ key: "retry", label: "Retry Payment", icon: <RetryIcon />, onClick: () => retry(payment) }]
      : []),
    ...(payment.status === "completed"
      ? [
          {
            key: "receipt",
            label: "Download Receipt",
            icon: <ReceiptIcon />,
            onClick: () => downloadReceipt(payment),
          },
        ]
      : []),
  ];

  return { itemsFor, receiptError };
}
