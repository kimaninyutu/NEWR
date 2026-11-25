import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { scrollToTop } from "@/utils/utils";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { payoutService } from "@/api/services/payout.service";
import {
  getPayoutCapabilities,
  supportsBridgePayout,
} from "@/utils/lib/payout-capabilities";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type {
  PayoutBreakdown,
  PayoutData,
} from "@/utils/lib/types/payout.types";
import FormatCurrency from "@/components/shared/format-currency";
import { BackArrowIcon } from "@/components/shared/icons";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import ConfirmOtpModal from "@/components/shared/confirm-otp-modal";
import TransferForm from "./components/transfer-form";
import SendReview from "./components/send-review";
import { useModal } from "@/utils/hooks/useModal";
import CadUnavailableModal from "@/pages/accounts/components/cad-unavailable-modal";
import { isCadPaused } from "@/pages/accounts/components/cad-paused";

const TAB_ORDER = [
  "external_transfer",
  "wallet_transfer",
  "other_wallet_transfer",
] as const;
type TabKey = (typeof TAB_ORDER)[number];

const tabFallbackLabel = (tab: TabKey, currency: string) => {
  if (tab === "wallet_transfer") return `${currency} Wallet`;
  if (tab === "other_wallet_transfer") return "Other Wallet";
  return currency === "NGN" ? "Bank Transfer" : "Interac e-Transfer";
};

const SendMoney = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId) as string;
  const { showError, showSuccess } = useToast();
  const { openModal } = useModal();

  const {
    queryFn: fetchWallet,
    data: wallet,
    loading: walletLoading,
  } = useRequest<string, string, WalletData>(
    walletService.walletById,
    businessId,
  );

  useEffect(() => {
    if (id) fetchWallet(id);
  }, [fetchWallet, id]);

  useDocumentTitle(`Rolla Business - Send Money`);

  const cadPaused = isCadPaused(wallet?.currency);
  useEffect(() => {
    if (!cadPaused) return;
    navigate(`/wallet/${id}`, { replace: true });
    openModal(<CadUnavailableModal />);
  }, [cadPaused, id, navigate, openModal]);

  // Use the API's capabilities, with a fallback for older Bridge responses.
  const capabilities = useMemo(
    () =>
      cadPaused
        ? undefined
        : (wallet?.capabilities ??
          (wallet?.status === "active" &&
          supportsBridgePayout(wallet.currency, wallet.provider)
            ? getPayoutCapabilities(wallet.currency, wallet.provider)
            : undefined)),
    [wallet, cadPaused],
  );

  const availableTabs = useMemo(
    () => TAB_ORDER.filter((tab) => capabilities?.[tab]?.enabled),
    [capabilities],
  );

  const [manualTab, setManualTab] = useState<TabKey | null>(null);
  const activeTab =
    (manualTab && availableTabs.includes(manualTab)
      ? manualTab
      : availableTabs[0]) ?? null;
  const capability = activeTab ? capabilities?.[activeTab] : undefined;

  const [step, setStep] = useState<1 | 2>(1);
  // Moving between form and review starts at the top of the page.
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [step]);
  const [reviewValues, setReviewValues] = useState<Record<string, string>>({});
  const [breakdown, setBreakdown] = useState<PayoutBreakdown | null>(null);
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [payoutData, setPayoutData] = useState<PayoutData | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  const handleContinue = (
    values: Record<string, string>,
    nextBreakdown: PayoutBreakdown,
  ) => {
    setReviewValues(values);
    setDescription(values.description ?? "");
    setBreakdown(nextBreakdown);
    setStep(2);
  };

  const buildPayload = (): Record<string, unknown> | null => {
    if (!wallet || !capability) return null;
    const payload: Record<string, unknown> = {
      currency: wallet.currency,
      payout_type: capability.payout_type,
    };

    capability.fields.forEach((field) => {
      if (field.readonly || field.name === "save_as_beneficiary" || field.name === "description") return;

      if (field.type === "decimal" || field.type === "dual_decimal") {
        const val = reviewValues[field.name];
        if (val) payload[field.name] = parseFloat(val.replace(/,/g, ""));
        return;
      }

      const val = reviewValues[field.name];
      if (val !== undefined && val !== "") payload[field.name] = val;
    });

    if (reviewValues.beneficiary_id) payload.beneficiary_id = reviewValues.beneficiary_id;
    if (reviewValues.save_as_beneficiary === "true") payload.save_as_beneficiary = true;

    if (description.trim()) payload.description = description.trim();

    return payload;
  };

  const onSubmit = async () => {
    const payload = buildPayload();
    if (!payload) return;

    setSubmitting(true);
    try {
      const res = await payoutService.createPayout(payload, businessId);
      setPayoutData(res.data.data);
      showSuccess(res.data.message || "Transfer initiated.");
      setOtpOpen(true);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const getRecipientLabel = () => {
    if (reviewValues.full_name) return reviewValues.full_name;
    if (reviewValues.name) return reviewValues.name;
    if (reviewValues.account_name) return reviewValues.account_name;
    if (reviewValues.first_name || reviewValues.last_name)
      return `${reviewValues.first_name ?? ""} ${reviewValues.last_name ?? ""}`.trim();
    if (reviewValues.email) return reviewValues.email;
    if (reviewValues.recipient) return reviewValues.recipient;
    return "Recipient";
  };

  const getRecipientSub = () =>
    reviewValues.account_number_display ||
    reviewValues.account_number ||
    reviewValues.email ||
    reviewValues.recipient ||
    undefined;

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
            Send Funds
          </h1>
        </div>
        <span className="body-sm text-(--color-text-caption)">
          Transfer money quickly and securely.
        </span>
      </div>

      {(walletLoading || !wallet) && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white animate-pulse">
          <div className="h-5 w-16 bg-gray-200 rounded" />
          <div className="w-full mt-6 h-24 rounded-[4px] border border-gray-200" />
          <div className="mt-8 space-y-4">
            <div className="h-10 w-full bg-gray-200 rounded-lg" />
            <div className="h-10 w-full bg-gray-200 rounded-lg" />
            <div className="h-12 w-full bg-gray-200 rounded-[4px]" />
          </div>
        </div>
      )}

      {!walletLoading && wallet && availableTabs.length === 0 && (
        <div className="w-full lg:w-[600px] mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white text-center">
          <p className="body-sm text-(--color-text-caption)">
            Send is not available for this wallet.
          </p>
        </div>
      )}

      {!walletLoading &&
        wallet &&
        availableTabs.length > 0 &&
        activeTab &&
        capability &&
        step === 1 && (
          <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
            <h1 className="body-md font-semibold text-(--color-text-heading)">
              Wallet
            </h1>

            <div className="w-full mt-6 p-6 rounded-[4px] border border-(--color-focus)">
              <div className="flex items-center">
                <span className="inline-flex mr-2">
                  <CurrencyIcon currency={wallet.currency} />
                </span>
                <span className="body-sm">
                  {CURRENCY_NAMES[wallet.currency] || wallet.currency}
                </span>
                <div className="w-[46px] h-[26px] p-[5px] bg-(--color-surface-success) rounded-[4px] ml-auto flex items-center justify-center">
                  <span className="font-normal body-xs text-(--color-text-success)">
                    Active
                  </span>
                </div>
              </div>
              <div className="flex items-center mt-4">
                <span className="body-xs text-(--color-text-caption)">
                  Available Balance:&nbsp;&nbsp;&nbsp;&nbsp;
                </span>
                <FormatCurrency
                  amount={parseFloat(wallet.ledger_balance)}
                  code={wallet.currency}
                  className="body-xs font-semibold text-(--color-text-active)"
                />
              </div>
            </div>

            <div className="h-[30px] w-full border-b border-(--color-primary) mt-8 flex items-center justify-between gap-6">
              {availableTabs.map((tab) => (
                <div
                  key={tab}
                  onClick={() => setManualTab(tab)}
                  className={`h-[30px] min-w-max cursor-pointer pb-[2px] ${
                    activeTab === tab
                      ? "border-b-2 border-b-(--color-focus)"
                      : ""
                  }`}>
                  <span className="body-xs font-semibold text-(--color-text-heading)">
                    {capabilities?.[tab]?.label ||
                      tabFallbackLabel(tab, wallet.currency)}
                  </span>
                </div>
              ))}
            </div>

            <TransferForm
              key={activeTab}
              wallet={wallet}
              businessId={businessId}
              capability={capability}
              activeTab={activeTab}
              onContinue={handleContinue}
            />
          </div>
        )}

      {!walletLoading && wallet && step === 2 && breakdown && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
          <SendReview
            breakdown={breakdown}
            walletCurrency={wallet.currency}
            recipientCurrency={reviewValues.to_currency || wallet.currency}
            recipientLabel={getRecipientLabel()}
            recipientSub={getRecipientSub()}
            paymentRail={breakdown.payment_rail || reviewValues.payment_rail}
            description={description}
            onDescriptionChange={setDescription}
            onBack={() => setStep(1)}
            onConfirm={onSubmit}
            submitting={submitting}
          />
        </div>
      )}

      <ConfirmOtpModal
        isOpen={otpOpen}
        confirmToken={payoutData?.confirm_token}
        twoFaMethod={payoutData?.two_fa_method}
        successTitle={capability?.payout_type === "external" && ["USD", "EUR", "GBP"].includes(wallet?.currency ?? "") ? "Payout submitted" : "Transaction Successful"}
        successMessage={capability?.payout_type === "external" && ["USD", "EUR", "GBP"].includes(wallet?.currency ?? "") ? "Your payout is processing. Its status will update when Bridge confirms the transfer." : "Your transfer has been completed successfully."}
        onConfirm={async (code) => {
          if (!payoutData) return { success: false };
          try {
            await payoutService.confirmPayout(
              { confirm_token: payoutData.confirm_token, code },
              businessId,
            );
            return { success: true };
          } catch (err) {
            if (axios.isAxiosError(err) && (err.response?.status === 410 || err.response?.status === 429)) {
              // Token expired or hit 3 failed attempts — the contract requires
              // starting over, not retrying with the now-dead confirm_token.
              setPayoutData(null);
              setOtpOpen(false);
              setStep(1);
              showError(getErrorMessage(err) || "This confirmation code has expired. Please start over.");
              return { success: false };
            }
            return { success: false, message: getErrorMessage(err) };
          }
        }}
        onResend={async () => {
          if (!payoutData) return;
          await payoutService.resendOtp(
            { confirm_token: payoutData.confirm_token },
            businessId,
          );
        }}
        onCancel={async () => {
          if (!payoutData) return;
          await payoutService.cancelPayout(
            { confirm_token: payoutData.confirm_token },
            businessId,
          );
        }}
        onClose={() => {
          setOtpOpen(false);
          navigate(`/wallet/${id}`);
        }}
      />
    </div>
  );
};

export default SendMoney;
