import { SpinnerIcon } from "@/components/shared/icons";
import FormatCurrency from "@/components/shared/format-currency";
import type { SwapBreakdown } from "@/utils/lib/types/payout.types";
import type { WalletData } from "@/utils/lib/types/wallet.types";

interface SwapReviewProps {
  breakdown: SwapBreakdown;
  toWallet: WalletData | undefined;
  onBack: () => void;
  onConfirm: () => void;
  submitting: boolean;
}

const SwapReview = ({
  breakdown,
  toWallet,
  onBack,
  onConfirm,
  submitting,
}: SwapReviewProps) => {
  const fromAmount = Number(breakdown.from_amount);
  const fee = Number(breakdown.total_fees);
  const convertAmount = fromAmount - fee;
  const received = Number(breakdown.amount_received);

  const getInitials = (name: string) => {
    const names = name.split(" ");
    const initials = names.map((n) => n.charAt(0).toUpperCase());
    return initials.join("");
  };

  return (
    <div>
      <h1 className="body-md font-semibold text-(--color-text-heading)">
        Wallet Swap
      </h1>

      <div className="mt-6">
        <span className="body-sm text-(--color-text-caption)">
          You&rsquo;ll Send
        </span>

        <div className="mt-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="body-sm font-semibold text-(--color-text-body)">
              Amount
            </span>
            <span className="body-sm font-semibold text-(--color-text-heading)">
              <FormatCurrency
                amount={fromAmount}
                code={breakdown.from_currency}
              />
            </span>
          </div>

          <div className="mt-10 flex justify-between items-center">
            <span className="body-sm text-(--color-text-body)">
              Transfer fees
            </span>
            <span className="body-sm text-(--color-text-heading)">
              <FormatCurrency amount={fee} code={breakdown.from_currency} />
            </span>
          </div>

          <div className="mt-10 flex justify-between items-center">
            <span className="body-sm text-(--color-text-body)">
              Amount to convert
            </span>
            <span className="body-sm text-(--color-text-heading)">
              <FormatCurrency
                amount={convertAmount}
                code={breakdown.from_currency}
              />
            </span>
          </div>

          {breakdown.rate_display && (
            <div className="mt-10 flex justify-between items-center">
              <span className="body-sm text-(--color-text-body)">
                Exchange rate
              </span>
              <span className="body-sm text-(--color-text-heading)">
                {breakdown.rate_display}
              </span>
            </div>
          )}
        </div>
      </div>

      <hr className="border-gray-200 my-6" />

      <div>
        <span className="body-sm text-(--color-text-caption)">
          You&rsquo;ll Receive
        </span>
        <div className="mt-4">
          <div className="flex justify-between items-center">
            <span className="body-sm text-(--color-text-body)">
              Total Amount
            </span>
            <span className="body-md font-semibold text-(--color-text-heading)">
              <FormatCurrency amount={received} code={breakdown.to_currency} />
            </span>
          </div>
        </div>
      </div>

      {breakdown.rate_display && (
        <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-100 text-center">
          <span className="body-sm text-(--color-text-body)">
            Exchange Rate : {breakdown.rate_display}
          </span>
        </div>
      )}

      {toWallet && (
        <div className="mt-6">
          <span className="body-sm text-(--color-text-caption)">Recipient</span>
          <div className="mt-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-(--color-surface-page) flex items-center justify-center shrink-0">
              {getInitials(toWallet.account_name || toWallet.currency)}
            </div>
            <div>
              <p className="body-sm font-semibold text-(--color-text-heading)">
                {toWallet.currency} Wallet
              </p>
              {toWallet.account_name ? (
                <p className="body-xs text-(--color-text-caption)">
                  {toWallet.account_name}
                </p>
              ) : (
                <p className="body-xs text-(--color-text-caption)">
                  {toWallet.interac_email}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 mt-10">
        <button
          type="button"
          onClick={onBack}
          className="w-full bg-(--color-surface-button-sec-default) text-(--color-text-body) font-semibold body-sm py-3.5 rounded-[4px] cursor-pointer">
          Back
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          className="w-full bg-(--color-surface-button-default) hover:bg-(--color-surface-button-hover) active:scale-[0.98] text-white font-semibold body-sm py-3.5 rounded-[4px] transition-all duration-150 shadow-md shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer">
          {submitting ? (
            <>
              <SpinnerIcon className="h-4 w-4 text-white" />
              <span>Processing...</span>
            </>
          ) : (
            <span>Send</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default SwapReview;
