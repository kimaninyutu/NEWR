/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { scrollToTop } from "@/utils/utils";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { getAmountLimitError } from "@/utils/lib/wallet-limits";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { swapService } from "@/api/services/swap.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type { SwapBreakdown, SwapData } from "@/utils/lib/types/payout.types";
import Input from "@/components/shared/form/input";
import { BackArrowIcon, SpinnerIcon, SwapArrowIcon } from "@/components/shared/icons";
import FormatCurrency from "@/components/shared/format-currency";
import ConfirmOtpModal from "@/components/shared/confirm-otp-modal";
import ProcessingModal from "@/components/shared/processing-modal";
import WalletPicker from "./components/wallet-picker";
import SwapReview from "./components/swap-review";
import { isBridgeWalletProvider } from "@/utils/lib/payout-capabilities";

const AMOUNT_PATTERN = /^\d{1,3}(,\d{3})*(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/;

const Swap = () => {
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId) as string;
  const [searchParams] = useSearchParams();
  const { showError, showSuccess } = useToast();
  useDocumentTitle("Rolla Business - Swap");

  const { queryFn: fetchWallets, data: wallets, loading: walletsLoading } = useRequest<
    undefined,
    string,
    WalletData[]
  >(walletService.listWallets, businessId);

  useEffect(() => {
    fetchWallets(undefined);
  }, [fetchWallets]);

  // Bridge swaps are not supported yet. Exclude Bridge wallets even if the
  // backend later starts returning payout capabilities for them.
  const swappableWallets = wallets?.filter(
    (w) => w.capabilities != null && !isBridgeWalletProvider(w.provider),
  );

  const [fromCurrency, setFromCurrency] = useState("");
  const [toCurrency, setToCurrency] = useState("");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (initialized || !swappableWallets || swappableWallets.length === 0)
      return;
    const queryCurrency = searchParams.get("currency");
    const matched = queryCurrency
      ? swappableWallets.find((w) => w.currency === queryCurrency)
      : undefined;
    const from = matched ?? swappableWallets[0];
    const to =
      swappableWallets.find((w) => w.currency !== from.currency) ??
      swappableWallets[1];
    setFromCurrency(from?.currency ?? "");
    setToCurrency(to?.currency ?? "");
    setInitialized(true);
  }, [initialized, swappableWallets, searchParams]);

  const fromWallet = swappableWallets?.find((w) => w.currency === fromCurrency);
  const toWallet = swappableWallets?.find((w) => w.currency === toCurrency);

  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [lastEditedSide, setLastEditedSide] = useState<"from" | "to">("from");
  const [amountRequiredError, setAmountRequiredError] = useState(false);

  const [breakdown, setBreakdown] = useState<SwapBreakdown | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  const [step, setStep] = useState<1 | 2>(1);
  // Moving between form and review starts at the top of the page.
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [step]);
  const [submitting, setSubmitting] = useState(false);
  const [swapData, setSwapData] = useState<SwapData | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  const swapCurrencies = () => {
    const prevFrom = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(prevFrom);
    setFromAmount(toAmount);
    setToAmount("");
    setLastEditedSide("from");
  };

  const debouncedFrom = useDebouncedValue(fromAmount, 500);
  const debouncedTo = useDebouncedValue(toAmount, 500);

  useEffect(() => {
    if (!fromCurrency || !toCurrency) return;

    if (fromCurrency === toCurrency) {
      setBreakdown(null);
      if (lastEditedSide === "from") setToAmount(fromAmount);
      else setFromAmount(toAmount);
      return;
    }

    const driving = lastEditedSide === "to" ? debouncedTo : debouncedFrom;
    const clean = driving.replace(/,/g, "");
    if (!clean || Number.isNaN(Number(clean))) {
      setBreakdown(null);
      return;
    }

    let ignore = false;
    setIsConverting(true);

    swapService
      .breakdown(
        {
          from_currency: fromCurrency,
          to_currency: toCurrency,
          ...(lastEditedSide === "to" ? { amount_to: clean } : { amount: clean }),
        },
        businessId,
      )
      .then((res) => {
        if (ignore) return;
        const data = res.data.data;
        setBreakdown(data);
        if (lastEditedSide === "to") {
          setFromAmount(data.from_amount.toFixed(2));
        } else {
          setToAmount(data.amount_received.toFixed(2));
        }
      })
      .catch(() => {
        if (!ignore) setBreakdown(null);
      })
      .finally(() => {
        if (!ignore) setIsConverting(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFrom, debouncedTo, lastEditedSide, fromCurrency, toCurrency, businessId]);

  const hasEnteredAmount = Boolean(fromAmount.trim() || toAmount.trim());
  const limitError = (() => {
   const amt =
     lastEditedSide === "to"
       ? Number(breakdown?.from_amount)
       : Number(fromAmount.replace(/,/g, ""));
    return getAmountLimitError(amt, fromWallet?.limits, fromWallet?.currency ?? "", "swap");
  })();
  const insufficientFunds = Boolean(breakdown?.insufficient_funds);
  const invalidAmount =
    (fromAmount && !AMOUNT_PATTERN.test(fromAmount)) || (toAmount && !AMOUNT_PATTERN.test(toAmount));

  const onContinue = () => {
    if (!hasEnteredAmount) {
      setAmountRequiredError(true);
      return;
    }
    setAmountRequiredError(false);
    if (invalidAmount || isConverting || insufficientFunds || limitError || !breakdown) return;
    setStep(2);
  };

  const resetForm = () => {
    setFromAmount("");
    setToAmount("");
    setBreakdown(null);
    setStep(1);
    setSwapData(null);
  };

  const executeSwap = async () => {
    if (!breakdown) return;
    setSubmitting(true);
    try {
      const res = await swapService.createSwap(
        {
          from_currency: fromCurrency,
          to_currency: toCurrency,
          amount: Number(breakdown.from_amount),
        },
        businessId,
      );
      setSwapData(res.data.data);
      setOtpOpen(true);
      showSuccess("Swap initiated. Please confirm with the code sent to you.");
    } catch (err) {
      showError(getErrorMessage(err) || "Failed to complete swap.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div>
        <div className="w-full flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer"
            aria-label="Go back">
            <BackArrowIcon />
          </button>
          <h1 className="body-md font-semibold mb-0 text-(--color-text-heading)">
            Swap Currency
          </h1>
        </div>
        <span className="body-sm text-(--color-text-caption)">
          Convert between currencies in seconds.
        </span>
      </div>

      {step === 1 && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
          <h1 className="body-md font-semibold text-(--color-text-heading)">
            Wallet
          </h1>

          {walletsLoading || !wallets ? (
            <div className="w-full mt-3 p-6 rounded-[4px] border border-(--color-focus) animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-5 h-5 mr-2 bg-gray-200 rounded" />
                  <div className="w-32 h-4 bg-gray-200 rounded" />
                </div>
                <div className="w-[104px] h-7 bg-gray-200 rounded" />
              </div>
              <div className="flex items-center mt-4">
                <div className="w-40 h-4 bg-gray-200 rounded" />
              </div>
            </div>
          ) : !swappableWallets || swappableWallets.length < 2 ? (
            <div className="w-full p-6 rounded-[4px] border border-(--color-secondary) bg-gray-50">
              <div className="flex flex-col items-center justify-center py-8">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-gray-400 mb-4">
                  <path
                    d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 10H15M9 14H13"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="body-sm font-medium text-(--color-text-caption)">
                  No wallet available to swap to
                </p>
                <p className="body-xs text-(--color-text-caption) mt-1">
                  You need at least 2 wallets to perform a swap
                </p>
              </div>
            </div>
          ) : (
            <>
              <WalletPicker
                wallets={swappableWallets}
                selected={fromWallet}
                excludeCurrency={toCurrency}
                description="Choose a wallet you want to send from"
                onSelect={(w) => setFromCurrency(w.currency)}
              />

              <div className="flex justify-center my-8 relative z-10">
                <button
                  type="button"
                  onClick={swapCurrencies}
                  className="w-[50px] h-[50px] rounded-full bg-(--color-surface-button-default) flex items-center justify-center hover:bg-(--color-surface-button-hover) transition-all shadow-lg cursor-pointer"
                  aria-label="Swap wallets">
                  <SwapArrowIcon />
                </button>
              </div>

              <WalletPicker
                wallets={swappableWallets}
                selected={toWallet}
                excludeCurrency={fromCurrency}
                description="Choose a wallet you want to send to"
                onSelect={(w) => setToCurrency(w.currency)}
              />

              <div className="space-y-4 mt-8">
                <div className="flex gap-6 items-end w-full">
                  <Input
                    name="fromAmount"
                    label="Amount to Send"
                    amount
                    placeholder="0.00"
                    icon={
                      <span className="body-xs font-medium text-gray-500">
                        {fromCurrency || "CAD"}
                      </span>
                    }
                    iconClassName="left-3"
                    className="pl-14"
                    containerClassName="w-full"
                    value={fromAmount}
                    onChange={(e) => {
                      setFromAmount(e.target.value);
                      setLastEditedSide("from");
                      setAmountRequiredError(false);
                    }}
                    hasError={amountRequiredError || Boolean(invalidAmount)}
                  />
                  <div className="flex items-center justify-center pb-2">
                    <span className="font-semibold body-sm text-(--color-text-body)">
                      OR
                    </span>
                  </div>
                  <Input
                    name="toAmount"
                    label="Amount to Receive"
                    amount
                    placeholder="0.00"
                    icon={
                      isConverting ? (
                        <SpinnerIcon />
                      ) : (
                        <span className="body-xs font-medium text-gray-500">
                          {toCurrency || "NGN"}
                        </span>
                      )
                    }
                    iconClassName={isConverting ? "right-3" : "left-3"}
                    className={isConverting ? "pr-10" : "pl-14"}
                    containerClassName="w-full"
                    value={toAmount}
                    onChange={(e) => {
                      setToAmount(e.target.value);
                      setLastEditedSide("to");
                      setAmountRequiredError(false);
                    }}
                    hasError={amountRequiredError || Boolean(invalidAmount)}
                  />
                </div>

                {amountRequiredError && (
                  <p className="text-[11px] text-(--color-text-error)">
                    Enter either amount to send or amount to receive.
                  </p>
                )}
                {!amountRequiredError && invalidAmount && (
                  <p className="text-[11px] text-(--color-text-error)">
                    Enter a valid amount.
                  </p>
                )}
                {limitError && (
                  <p className="text-[11px] text-(--color-text-error)">
                    {limitError}
                  </p>
                )}

                <p className="body-xs font-normal text-(--color-text-caption)">
                  Enter the amount to swap or the amount you want to receive;
                  the other updates automatically.
                </p>

                {isConverting && (
                  <div className="flex items-center gap-1.5 text-xs text-(--color-text-caption)">
                    <SpinnerIcon className="h-3 w-3" />
                    Calculating fees...
                  </div>
                )}

                {!isConverting && breakdown?.rate_display && (
                  <div>
                    <span className="body-xs font-semibold text-(--color-text-body)">
                      {breakdown.rate_display}
                    </span>
                  </div>
                )}

                {!isConverting && breakdown && (
                  <p className="body-xs font-semibold text-(--color-text-body)">
                    Fee:{" "}
                    <FormatCurrency
                      amount={Number(breakdown.total_fees)}
                      code={fromCurrency}
                    />
                    . You pay{" "}
                    <FormatCurrency
                      amount={Number(breakdown.from_amount)}
                      code={fromCurrency}
                    />{" "}
                    total.
                  </p>
                )}

                {insufficientFunds && (
                  <p className="text-sm text-(--color-text-error) font-medium text-center mt-3">
                    Insufficient funds to complete this swap.
                  </p>
                )}

                <button
                  type="button"
                  onClick={onContinue}
                  disabled={isConverting}
                  className={`w-full active:scale-[0.98] font-semibold body-sm py-3.5 rounded-[4px] transition-all duration-150 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-8 cursor-pointer ${
                    isConverting
                      ? "bg-[#D4D4D8] text-white shadow-none hover:bg-[#D4D4D8]"
                      : "bg-(--color-surface-button-default) text-white shadow-md shadow-indigo-200 hover:bg-(--color-surface-button-hover)"
                  }`}>
                  {submitting ? (
                    <>
                      <SpinnerIcon className="h-4 w-4 text-white" />
                      <span>Processing...</span>
                    </>
                  ) : isConverting ? (
                    <>
                      <SpinnerIcon className="h-4 w-4 text-white" />
                      <span>Loading...</span>
                    </>
                  ) : (
                    <span>Continue</span>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {step === 2 && breakdown && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
          <SwapReview
            breakdown={breakdown}
            toWallet={toWallet}
            onBack={() => setStep(1)}
            onConfirm={executeSwap}
            submitting={submitting}
          />
        </div>
      )}

      <ProcessingModal isOpen={submitting} />

      <ConfirmOtpModal
        isOpen={otpOpen}
        confirmToken={swapData?.confirm_token}
        twoFaMethod={swapData?.two_fa_method}
        successTitle="Swap Successful"
        successMessage="Your transaction has been completed successfully. A confirmation will be sent shortly."
        onConfirm={async (code) => {
          if (!swapData) return { success: false };
          try {
            await swapService.confirmSwap(
              { confirm_token: swapData.confirm_token, code },
              businessId,
            );
            return { success: true };
          } catch (err) {
            return { success: false, message: getErrorMessage(err) };
          }
        }}
        onResend={async () => {
          if (!swapData) return;
          await swapService.resendOtp(
            { confirm_token: swapData.confirm_token },
            businessId,
          );
        }}
        onCancel={async () => {
          if (!swapData) return;
          await swapService.cancelSwap(
            { confirm_token: swapData.confirm_token },
            businessId,
          );
        }}
        onClose={() => {
          setOtpOpen(false);
          resetForm();
        }}
      />
    </div>
  );
};

export default Swap;
