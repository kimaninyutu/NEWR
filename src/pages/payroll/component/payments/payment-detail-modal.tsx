import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollPayment } from "@/utils/lib/types/payroll.types";
import { ModalShell } from "../../common/modal-shell";
import { runCycle, shortDate } from "../../common/pay-run-display";
import { usePayrollRead } from "../../common/use-payroll-read";
import { paySections } from "../payruns/data";
import { useStatusLabels } from "../../common/use-status-labels";
import { PayDetailSection } from "../payruns/modals/pay-detail-section";
import { toPayLines } from "../payruns/schedule-view";
import {
  employeeName,
  paymentMethodLabel,
  paymentStatusColor,
} from "./payments-view";

interface PaymentDetailModalProps {
  /** The payout as the table last read it; shown until the modal's own read lands. */
  payment: PayrollPayment;
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 body-sm">
    <span className="text-[#514A68]">{label}</span>
    <span className="text-right text-[#1D1A27]">{children}</span>
  </div>
);

/** "View Payment": the payout, the run it was paid on, and the pay behind it. */
export const PaymentDetailModal = ({ payment: listed }: PaymentDetailModalProps) => {
  const { closeModal } = useModal();
  const read = usePayrollRead<{ payment: PayrollPayment }>(
    `payments/${encodeURIComponent(listed.item_id)}`,
  );
  const payment = read.data?.payment ?? listed;
  const statuses = useStatusLabels("payment_statuses");

  return (
    <ModalShell title="Payment Details" className="flex max-h-[85vh] max-w-[480px] flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto">
        <div className="space-y-4">
          <Field label="Employee">{employeeName(payment)}</Field>
          <Field label="Pay Run">{payment.run.schedule_name}</Field>
          <Field label="Pay Cycle">{runCycle(payment.run)}</Field>
          <Field label="Pay Date">{shortDate(payment.run.pay_date)}</Field>
          <Field label="Amount">
            <FormatCurrency amount={Number(payment.amount)} code={payment.currency} />
          </Field>
          <Field label="Method">{paymentMethodLabel(payment.method)}</Field>
          <Field label="Reference">{payment.reference ?? "—"}</Field>
          <Field label="Status">
            <span className={paymentStatusColor(payment.status)}>
              {statuses.label(payment.status)}
            </span>
          </Field>
        </div>

        {payment.failure_reason && (
          <p className="rounded bg-[#FDECEC] px-4 py-3 body-sm text-[#E34343]">
            {payment.failure_reason}
          </p>
        )}

        <div className="flex items-center gap-2 rounded bg-[#F7F8FF] px-4 py-3 body-sm-semibold">
          <span className="text-[#363146]">Net Pay</span>
          <FormatCurrency
            amount={Number(payment.totals.net)}
            code={payment.currency}
            className="text-[#3C329D]"
          />
        </div>

        {paySections.map((section) => (
          <PayDetailSection
            key={section.kind}
            title={section.title}
            items={toPayLines(payment, section.kind)}
          />
        ))}

        {read.error && (
          <p role="alert" className="body-sm text-(--color-text-error)">
            {read.error}
          </p>
        )}
      </div>
      <Button size="SMALL" className="mt-6 w-full" onClick={closeModal}>
        Close
      </Button>
    </ModalShell>
  );
};
