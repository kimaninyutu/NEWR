import axios from "axios";
import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollPayment, PayrollRetryQuote } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";
import { LoadingStatus, ShimmerBar } from "../../common/shimmer";
import { usePayrollApi } from "../../common/use-payroll-api";
import { usePayrollRead } from "../../common/use-payroll-read";
import { ConfirmActionModal } from "../payruns/components/confirm-action-modal";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import { RetryQuoteBreakdown } from "./retry-quote-breakdown";
import { employeeName } from "./payments-view";

/** 409: another retry of this payout is already under way. */
const alreadyRetrying = (failure: unknown) =>
  axios.isAxiosError(failure) && failure.response?.status === 409;

interface RetryPaymentModalProps {
  payment: PayrollPayment;
  /** Called whatever the outcome: the payout may have changed. */
  onRetried: () => void;
}

/**
 * Confirms a failed payout's retry once its quote shows what it debits. A
 * retry already under way is not an error: it says so and closes.
 */
export const RetryPaymentModal = ({ payment, onRetried }: RetryPaymentModalProps) => {
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const path = `payments/${encodeURIComponent(payment.item_id)}`;
  const quote = usePayrollRead<PayrollRetryQuote>(`${path}/retry-quote`);
  const name = employeeName(payment);
  const amount = formatMoney(Number(payment.amount), payment.currency, 2);

  const retry = () =>
    payroll
      .post(`${path}/retry`, undefined)
      .finally(onRetried)
      .then(
        () =>
          openModal(
            <PayrunStatusModal
              title="Payment Retried"
              message={`${name}'s payment is on its way again.`}
            />,
          ),
        (failure: unknown) => {
          if (!alreadyRetrying(failure)) throw failure;
          openModal(
            <PayrunStatusModal
              title="Retry in Progress"
              message="This payment is already being retried."
            />,
          );
        },
      );

  return (
    <ConfirmActionModal
      title="Retry Payment"
      message={`Retry ${name}'s ${amount} payment?`}
      confirmLabel="Retry"
      confirmDisabled={!quote.data}
      onConfirm={retry}>
      {quote.error ? (
        <ReadError error={quote.error} onRetry={quote.reload} />
      ) : quote.data ? (
        <RetryQuoteBreakdown quote={quote.data} />
      ) : (
        <div className="space-y-3">
          <LoadingStatus label="Loading what the retry costs" />
          <ShimmerBar className="h-4 w-full" />
          <ShimmerBar className="h-4 w-full" />
          <ShimmerBar className="h-4 w-full" />
        </div>
      )}
    </ConfirmActionModal>
  );
};
