import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollProcessedRun } from "@/utils/lib/types/payroll.types";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { PayrunStatusModal } from "../modals/payrun-status-modal";

interface PayrunSuccessProps {
  run: PayrollProcessedRun;
  scheduleName: string;
  onClose: () => void;
}

/** After the code is confirmed: what was paid, and sending the payslips. */
export const PayrunSuccess = ({ run, scheduleName, onClose }: PayrunSuccessProps) => {
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const sending = useGuardedMutation();
  const [payslipSent, setPayslipSent] = useState(false);

  const sendPayslips = () =>
    sending.run(
      () => payroll.post(`runs/${encodeURIComponent(run.run_id)}/payslips/send`, undefined),
      () => {
        setPayslipSent(true);
        openModal(
          <PayrunStatusModal
            title="Payslip Sent"
            message="You have successfully sent employees payment slips."
          />,
        );
      },
    );

  return (
    <section className="flex flex-col items-center py-10 text-center">
      <h1 className="max-w-[420px] h5 text-[#1D1A27]">
        Your pay run has been successfully processed
      </h1>

      <div className="my-8 flex items-center justify-center">
        <div className="relative flex h-52 w-52 items-center justify-center ">
          <div className="absolute h-full w-full rounded-full shadow-lg bg-white" />
          <div className="absolute h-40 w-40 rounded-full shadow-lg bg-white" />
          <div className="absolute h-28 w-28 rounded-full shadow-lg bg-white" />
          <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-[#69F0AE] shadow-sm">
            <svg
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex w-full max-w-[360px] items-center justify-between bg-white rounded border border-[#756CD6] px-4 py-3 text-left body-xs">
        <div className="space-y-4">
          <p className="font-medium text-[#363146] text-sm">Total Employees</p>
          <p className="mt-1 text-[#514A68] text-base">
            {run.employee_count} Employees
          </p>
        </div>
        <div className="space-y-4">
          <p className="font-medium text-[#363146] text-sm">
            Total Payroll Cost
          </p>
          <FormatCurrency
            amount={Number(run.funding.total_debit)}
            code={run.funding.currency}
            className="mt-1 block text-[#514A68] text-base"
          />
        </div>
      </div>

      <p className="my-8 body-sm text-[#514A68]">
        You have successfully completed your {scheduleName} pay run.
      </p>

      <div className="flex w-fit items-center justify-between space-x-8 bg-[#FFFFFF] rounded border border-[#DFDFEA] px-4 py-3 text-left">
        <div>
          <p className="body-xs-medium text-[#363146]">
            Send Payslip to your employees
          </p>
          <p className="mt-0.5 body-xs text-[#514A68]">
            {payslipSent ? "Sent" : "Not sent yet"}
          </p>
        </div>
        <button
          type="button"
          className="bg-[#EEEEF4] text-xs text-[#363146] py-2 px-3 rounded "
          disabled={payslipSent || sending.busy}
          onClick={() => void sendPayslips()}>
          Send Payslip
        </button>
      </div>

      {sending.error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {sending.error}
        </p>
      )}

      <Button size="SMALL" className="mt-6 w-full max-w-[360px]" onClick={onClose}>
        Close
      </Button>
    </section>
  );
};
