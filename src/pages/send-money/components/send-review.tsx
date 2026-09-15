import Textarea from "@/components/shared/form/textarea";
import { SpinnerIcon } from "@/components/shared/icons";
import type { PayoutBreakdown } from "@/utils/lib/types/payout.types";

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

interface SendReviewProps {
  breakdown: PayoutBreakdown;
  walletCurrency: string;
  recipientCurrency: string;
  recipientLabel: string;
  recipientSub?: string;
  paymentRail?: string | null;
  description: string;
  onDescriptionChange: (value: string) => void;
  onBack: () => void;
  onConfirm: () => void;
  submitting: boolean;
}

const SendReview = ({
  breakdown,
  walletCurrency,
  recipientCurrency,
  recipientLabel,
  recipientSub,
  paymentRail,
  description,
  onDescriptionChange,
  onBack,
  onConfirm,
  submitting,
}: SendReviewProps) => {
  const recipientGets = breakdown.recipient_gets;
  const fee = breakdown.fee_amount;
  const total = breakdown.total_debit;

  return (
    <div>
      <h1 className="body-md font-semibold text-(--color-text-heading)">Transfer Summary</h1>

      <div className="w-full flex justify-between items-center mt-6">
        <span className="font-normal body-sm text-(--color-text-body)">Recipient Gets</span>
        <span className="font-normal body-sm text-(--color-text-body)">
          {recipientCurrency} {Number(recipientGets ?? "0").toFixed(2)}
        </span>
      </div>
      <div className="w-full flex justify-between items-center mt-4">
        <span className="font-normal body-sm text-(--color-text-body)">Transfer Fee</span>
        <span className="font-normal body-sm text-(--color-text-body)">
          {walletCurrency} {Number(fee ?? "0").toFixed(2)}
        </span>
      </div>
      {paymentRail && (
        <div className="w-full flex justify-between items-center mt-4">
          <span className="font-normal body-sm text-(--color-text-body)">Payment Rail</span>
          <span className="font-semibold body-sm uppercase text-(--color-text-body)">{paymentRail === "wire" ? "Fedwire" : paymentRail.replace(/_/g, " ")}</span>
        </div>
      )}
      {breakdown.rate_display && (
        <div className="w-full flex justify-between items-center mt-4">
          <span className="font-normal body-sm text-(--color-text-body)">Exchange Rate</span>
          <span className="font-normal body-sm text-(--color-text-body)">{breakdown.rate_display}</span>
        </div>
      )}

      <hr className="border-(--color-primary) my-6" />

      <div className="w-full flex justify-between items-center">
        <span className="font-semibold body-sm text-(--color-text-body)">Total</span>
        <span className="font-semibold body-sm text-(--color-text-body)">
          {walletCurrency} {Number(total ?? "0").toFixed(2)}
        </span>
      </div>

      <span className="font-semibold mt-8 block body-xs text-(--color-text-body)">Recipient</span>
      <div className="flex items-start mt-4">
        <div className="w-14 h-14 rounded-full bg-(--color-surface-page) font-medium text-(--color-text-body) text-[20px] leading-14 overflow-hidden flex items-center justify-center shrink-0">
          {initials(recipientLabel) || "??"}
        </div>
        <div className="flex flex-col items-start ml-3 mt-1">
          <span className="body-md font-semibold text-(--color-text-body)">{recipientLabel}</span>
          {recipientSub && (
            <span className="body-xs font-light text-(--color-text-body) mt-1">{recipientSub}</span>
          )}
        </div>
      </div>

      <Textarea
        name="description"
        label="Description"
        optional
        rows={3}
        placeholder="What is this transfer for?"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        containerClassName="my-8"
      />

      <div className="w-full flex gap-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full bg-(--color-surface-button-sec-default) text-(--color-text-body) font-semibold body-sm py-3.5 rounded-[4px] cursor-pointer"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          className="w-full bg-(--color-surface-button-default) hover:bg-(--color-surface-button-hover) active:scale-[0.98] text-white font-semibold body-sm py-3.5 rounded-[4px] transition-all duration-150 shadow-md shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <SpinnerIcon className="h-4 w-4 text-white" />
              <span>Processing...</span>
            </>
          ) : (
            <span>Confirm Transfer</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default SendReview;
