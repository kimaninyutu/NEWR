import Button from "@/components/shared/form/button";
import FileInput from "@/components/shared/form/file-input";
import FormatCurrency from "@/components/shared/format-currency";
import { useState, useEffect } from "react";
import type { PaymentOption } from "@/utils/lib/types/public-payment.types";
import type { Payment } from "@/utils/lib/types/invoice.types";

interface ManualPaymentFlowProps {
  paymentOption: PaymentOption;
  intentData: Payment;
  invoiceNumber: string;
  onConfirm: (file: File | null) => void;
  isConfirming: boolean;
}

const ManualPaymentFlow = ({
  paymentOption,
  intentData,
  invoiceNumber,
  onConfirm,
  isConfirming,
}: ManualPaymentFlowProps) => {
  const [timeLeft, setTimeLeft] = useState(() => {
    if (intentData?.quote_expires_at) {
      const diff = Math.floor(
        (new Date(intentData.quote_expires_at).getTime() - Date.now()) / 1000,
      );
      return Math.max(0, diff);
    }
    return 15 * 60;
  });
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const bankDetails = paymentOption.bank_details;
  const interacDetails = paymentOption.interac_details;

  return (
    <div className="text-[#1D1A27]">
      <h2 className="text-center font-semibold text-lg mb-8">Pay Invoice</h2>

      {bankDetails && (
        <div className="border border-[#EEEEF4] rounded-lg p-6 mb-8">
          <h3 className="font-semibold mb-6">Bank Details</h3>
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div>
              <p className="text-xs text-[#514A68] mb-1">Account Name</p>
              <p className="font-semibold text-sm text-[#1D1A27]">
                {bankDetails.account_name}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Account Number</p>
              <p className="font-semibold text-sm text-[#1D1A27]">
                {bankDetails.account_number}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Bank Name</p>
              <p className="font-semibold text-sm text-[#1D1A27]">
                {bankDetails.bank_name}
              </p>
            </div>
          </div>
          {(bankDetails.sort_code || bankDetails.routing_details) && (
            <div className="grid grid-cols-3 gap-6">
              {bankDetails.sort_code && (
                <div>
                  <p className="text-xs text-[#514A68] mb-1">Sort Code</p>
                  <p className="font-semibold text-sm text-[#1D1A27]">
                    {bankDetails.sort_code}
                  </p>
                </div>
              )}
              {bankDetails.routing_details && (
                <div>
                  <p className="text-xs text-[#514A68] mb-1">SWIFT/BIC</p>
                  <p className="font-semibold text-sm text-[#1D1A27]">
                    {bankDetails.routing_details}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!bankDetails && interacDetails && (
        <div className="border border-[#EEEEF4] rounded-lg p-6 mb-8">
          <h3 className="font-semibold mb-6">Interac e-Transfer Details</h3>
          <div className="mb-4">
            <p className="text-xs text-[#514A68] mb-1">Interac Email</p>
            <p className="font-semibold text-sm text-[#1D1A27]">
              {interacDetails.email}
            </p>
          </div>
          <p className="text-sm text-[#514A68]">
            Send your Interac e-Transfer to the email above, and include the
            payment reference below in the transfer memo/message so the
            business can match your payment.
          </p>
        </div>
      )}

      <h3 className="font-semibold text-center mb-6">
        Invoice {invoiceNumber}
      </h3>

      <div className="space-y-4 text-sm mb-6 border-y border-[#EEEEF4] py-4">
        <div className="flex justify-between py-4 ">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Invoice Amount
          </span>
          <span className="font-semibold">
            <FormatCurrency
              amount={Number(intentData.invoice_amount?.amount || 0)}
              code={intentData.invoice_amount?.currency || "NGN"}
            />
          </span>
        </div>
        <div className="flex justify-between py-4">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Amount to Transfer
          </span>
          <span className="font-semibold">
            <FormatCurrency
              amount={Number(intentData.settlement_amount?.amount || 0)}
              code={intentData.settlement_amount?.currency || "NGN"}
            />
          </span>
        </div>
        <div className="flex justify-between py-4">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            FX Rate
          </span>
          <span className="font-semibold">
            {intentData.rate_display || "1 = 1"}
          </span>
        </div>
        <div className="flex justify-between py-4">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Reference
          </span>
          <span className="font-semibold">{intentData.payment_reference}</span>
        </div>
      </div>

      <div className="bg-[#FFF4E5] border border-[#FFD8A8] text-[#E85C0D] p-4 rounded-lg flex items-start gap-3 mb-8 text-sm">
        <svg
          className="w-5 h-5 flex-shrink-0 mt-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <p>
          Note: Your exchange rate is secured for {formatTime(timeLeft)}{" "}
          minutes. Please complete your payment and upload the receipt before
          this period ends to avoid rate changes.
        </p>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Proof of Payment (Optional)</h3>
        <p className="text-sm text-[#514A68] mb-4">
          Upload a clear copy of your payment receipt to help the business
          confirm your transfer faster
        </p>
        <FileInput
          name="receipt"
          placeholder="Upload Receipt"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={(files) =>
            setReceiptFile(files && files.length > 0 ? files[0] : null)
          }
        />
      </div>

      <Button
        className="w-full"
        onClick={() => onConfirm(receiptFile)}
        disabled={isConfirming}>
        Confirm Payment
      </Button>
    </div>
  );
};

export default ManualPaymentFlow;
