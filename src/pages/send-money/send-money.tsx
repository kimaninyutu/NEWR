/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
// There is no Send/Swap API on the business backend yet — fakePayoutApi
// mirrors payout.service.ts's shape so swapping to the real service later
// is a one-line import change. See src/data/send-swap-fake-data.ts.
import { fakePayoutApi, getFakeCapabilities } from "@/data/send-swap-fake-data";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { WalletData, CapabilityField } from "@/utils/lib/types/wallet.types";
import type { Beneficiary, Bank, PayoutBreakdown, PayoutData } from "@/utils/lib/types/payout.types";
import type { SelectOption } from "@/components/shared/form/select";
import FormatCurrency from "@/components/shared/format-currency";
import Checkbox from "@/components/shared/form/checkbox";
import { BackArrowIcon, SpinnerIcon } from "@/components/shared/icons";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import ConfirmOtpModal from "@/components/shared/confirm-otp-modal";
import DynamicField from "./components/dynamic-field";
import BeneficiaryStrip from "./components/beneficiary-strip";
import SendReview from "./components/send-review";

const TAB_ORDER = ["external_transfer", "wallet_transfer", "other_wallet_transfer"] as const;
type TabKey = (typeof TAB_ORDER)[number];

const tabFallbackLabel = (tab: TabKey, currency: string) => {
  if (tab === "wallet_transfer") return `${currency} Wallet`;
  if (tab === "other_wallet_transfer") return "Other Wallet";
  return currency === "NGN" ? "Bank Transfer" : "Interac e-Transfer";
};

type LookupStatus = "idle" | "loading" | "success" | "error";

const AMOUNT_PATTERN = /^\d{1,3}(,\d{3})*(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/;

const   SendMoney = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId) as string;
  const { showError, showSuccess } = useToast();

  const { queryFn: fetchWallet, data: wallet, loading: walletLoading } = useRequest<
    string,
    string,
    WalletData
  >(walletService.walletById, businessId);

  useEffect(() => {
    if (id) fetchWallet(id);
  }, [fetchWallet, id]);

  useDocumentTitle(`Rolla Business - Send Money`);

  const capabilities = useMemo(
    () => (wallet ? getFakeCapabilities(wallet.currency) : undefined),
    [wallet],
  );

  const availableTabs = useMemo(
    () => TAB_ORDER.filter((tab) => capabilities?.[tab]?.enabled),
    [capabilities],
  );

  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  useEffect(() => {
    if (!activeTab && availableTabs.length > 0) setActiveTab(availableTabs[0]);
  }, [activeTab, availableTabs]);

  const capability = activeTab ? capabilities?.[activeTab] : undefined;
  const fields = useMemo(() => capability?.fields ?? [], [capability]);

  const amountField = useMemo(
    () => fields.find((f) => f.type === "decimal" || f.type === "dual_decimal"),
    [fields],
  );

  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastEditedSide, setLastEditedSide] = useState<"from" | "to">("from");
  const [description, setDescription] = useState("");
  const [saveAsBeneficiary, setSaveAsBeneficiary] = useState(true);

  const [breakdown, setBreakdown] = useState<PayoutBreakdown | null>(null);
  const [isBreakingDown, setIsBreakingDown] = useState(false);

  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);

  const [lookupStatus, setLookupStatus] = useState<LookupStatus>("idle");

  const [submitting, setSubmitting] = useState(false);
  const [payoutData, setPayoutData] = useState<PayoutData | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);

  // Reset per-tab state when the active transfer method changes
  useEffect(() => {
    setValues({});
    setErrors({});
    setBreakdown(null);
    setLookupStatus("idle");
    setLastEditedSide("from");
    setStep(1);
  }, [activeTab]);

  // Load beneficiaries for the active tab's transfer method
  useEffect(() => {
    if (!wallet || !capability) return;
    let ignore = false;
    fakePayoutApi
      .listBeneficiaries({ currency: wallet.currency, transfer_method: capability.transfer_method })
      .then((res) => {
        if (!ignore) setBeneficiaries(res.data.data ?? []);
      })
      .catch(() => {
        if (!ignore) setBeneficiaries([]);
      });
    return () => {
      ignore = true;
    };
  }, [wallet, capability]);

  // Load bank list only if the active tab needs a bank_id select
  const needsBankSelect = fields.some((f) => f.type === "select" && f.name === "bank_id");
  useEffect(() => {
    if (!needsBankSelect || !wallet) return;
    let ignore = false;
    fakePayoutApi
      .listBanks()
      .then((res) => {
        if (!ignore) setBanks(res.data.data ?? []);
      })
      .catch(() => {
        if (!ignore) setBanks([]);
      });
    return () => {
      ignore = true;
    };
  }, [needsBankSelect, wallet]);

  const bankOptions: SelectOption[] = banks.map((b) => ({ label: b.name, value: b.bank_id }));

  const handleFieldChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    if (amountField?.pair && name === amountField.pair.name) setLastEditedSide("to");
    else if (amountField && name === amountField.name) setLastEditedSide("from");
  };

  // Live fee/rate breakdown as the user types an amount
  const primaryRaw = amountField ? (values[amountField.name] ?? "") : "";
  const pairRaw = amountField?.pair ? (values[amountField.pair.name] ?? "") : "";
  const debouncedPrimary = useDebouncedValue(primaryRaw, 500);
  const debouncedPair = useDebouncedValue(pairRaw, 500);

  useEffect(() => {
    if (!wallet || !capability || !amountField) return;

    const drivingRaw = lastEditedSide === "to" ? debouncedPair : debouncedPrimary;
    const clean = drivingRaw.replace(/,/g, "");
    if (!clean || Number.isNaN(Number(clean))) {
      setBreakdown(null);
      return;
    }

    if (activeTab === "other_wallet_transfer" && !values.to_currency) {
      setBreakdown(null);
      return;
    }

    let ignore = false;
    setIsBreakingDown(true);

    const query = {
      currency: wallet.currency,
      to_currency: activeTab === "other_wallet_transfer" ? values.to_currency : undefined,
      ...(lastEditedSide === "to" ? { amount_to: clean } : { amount: clean }),
    };

    fakePayoutApi
      .breakdown(query)
      .then((res) => {
        if (ignore) return;
        const data = res.data.data;
        setBreakdown(data);
        if (amountField.pair) {
          if (lastEditedSide === "to") {
            setValues((prev) => ({ ...prev, [amountField.name]: data.amount ?? prev[amountField.name] }));
          } else {
            setValues((prev) => ({
              ...prev,
              [amountField.pair!.name]: data.recipient_gets ?? data.amount_to ?? prev[amountField.pair!.name],
            }));
          }
        }
      })
      .catch(() => {
        if (!ignore) setBreakdown(null);
      })
      .finally(() => {
        if (!ignore) setIsBreakingDown(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedPrimary, debouncedPair, lastEditedSide, wallet, capability, amountField, activeTab, values.to_currency]);

  // Recipient lookup / verification wiring
  const lookup = capability?.lookup;
  const requiredJoined = (lookup?.requires ?? []).map((r) => values[r] ?? "").join("|");
  const debouncedRequired = useDebouncedValue(requiredJoined, 500);

  useEffect(() => {
    if (!lookup) {
      setLookupStatus("idle");
      return;
    }
    const allFilled = (lookup.requires ?? []).every((r) => (values[r] ?? "").trim() !== "");
    if (!allFilled) {
      setLookupStatus("idle");
      return;
    }

    let ignore = false;
    setLookupStatus("loading");

    const endpoint = lookup.endpoint;
    const request = endpoint.includes("resolve-account")
      ? fakePayoutApi.resolveAccount()
      : endpoint.includes("verify")
        ? fakePayoutApi.verifyAccount()
        : fakePayoutApi.lookupUser({ email: values.email ?? "" });

    request
      .then((res) => {
        if (ignore) return;
        const source = res.data.data as Record<string, unknown>;
        const resolvedName =
          (source.full_name as string) ||
          (source.account_name as string) ||
          (source.name as string) ||
          [source.first_name, source.last_name].filter(Boolean).join(" ");

        setValues((prev) => {
          const next = { ...prev };
          (lookup.populates ?? []).forEach((field) => {
            next[field] = field.toLowerCase().includes("name")
              ? resolvedName || ""
              : String(source[field] ?? "");
          });
          return next;
        });
        setLookupStatus("success");
      })
      .catch(() => {
        if (ignore) return;
        setValues((prev) => {
          const next = { ...prev };
          (lookup.populates ?? []).forEach((field) => {
            next[field] = "";
          });
          return next;
        });
        setLookupStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, [debouncedRequired, values, lookup]);

  const selectBeneficiary = (b: Beneficiary) => {
    setValues((prev) => {
      const next = { ...prev };
      if (b.email) next.email = b.email;
      if (b.account_number) next.account_number = b.account_number;
      if (b.bank_id) next.bank_id = b.bank_id;
      if (b.to_currency) next.to_currency = b.to_currency;
      return next;
    });

    const populates = lookup?.populates ?? [];
    const nameAlreadyKnown = b.full_name || b.account_name;
    const canSkipLookup = populates.length > 0 && populates.every((f) => (f.toLowerCase().includes("name") ? Boolean(nameAlreadyKnown) : true));

    if (canSkipLookup) {
      setValues((prev) => {
        const next = { ...prev };
        populates.forEach((f) => {
          if (f.toLowerCase().includes("name")) next[f] = b.full_name || b.account_name || "";
        });
        return next;
      });
      setLookupStatus("success");
    }
  };

  const shouldRenderField = (field: CapabilityField) => {
    if (activeTab !== "other_wallet_transfer") return true;
    if (field.name === "to_currency") return true;
    return Boolean(values.to_currency);
  };

  const getAmountLimitError = (): string | null => {
    if (!wallet?.limits || !amountField) return null;
    const raw = lastEditedSide === "to" ? (values[amountField.pair?.name ?? ""] ?? "") : (values[amountField.name] ?? "");
    const amt = Number(raw.replace(/,/g, ""));
    if (!amt) return null;

    const { min_transaction_amount, max_transaction_amount, daily_remaining, weekly_remaining, monthly_remaining } = wallet.limits;
    const currency = wallet.currency;
    if (Number(min_transaction_amount) > 0 && amt < Number(min_transaction_amount)) {
      return `Minimum transfer amount is ${min_transaction_amount} ${currency}`;
    }
    if (Number(max_transaction_amount) > 0 && amt > Number(max_transaction_amount)) {
      return `Maximum transfer amount is ${max_transaction_amount} ${currency}`;
    }
    if (Number(daily_remaining) >= 0 && amt > Number(daily_remaining)) {
      return `This exceeds your daily remaining limit of ${daily_remaining} ${currency}`;
    }
    if (Number(weekly_remaining) >= 0 && amt > Number(weekly_remaining)) {
      return `This exceeds your weekly remaining limit of ${weekly_remaining} ${currency}`;
    }
    if (Number(monthly_remaining) >= 0 && amt > Number(monthly_remaining)) {
      return `This exceeds your monthly remaining limit of ${monthly_remaining} ${currency}`;
    }
    return null;
  };

  const limitError = getAmountLimitError();
  const insufficientFunds = Boolean(breakdown?.insufficient_funds);
  const isContinueDisabled =
    !amountField ||
    isBreakingDown ||
    insufficientFunds ||
    Boolean(limitError) ||
    (Boolean(lookup) && lookupStatus !== "success");

  const validateFields = (): boolean => {
    const newErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (!shouldRenderField(field)) return;

      if (field.type === "dual_decimal" && field.pair) {
        const primaryVal = (values[field.name] ?? "").trim();
        const pairVal = (values[field.pair.name] ?? "").trim();
        if (!primaryVal && !pairVal) {
          newErrors[field.name] = "Enter an amount to send or receive";
        }
        return;
      }

      const val = (values[field.name] ?? "").trim();
      if (field.required && !val) {
        newErrors[field.name] = `${field.label} is required`;
        return;
      }
      if (val && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        newErrors[field.name] = "Enter a valid email address";
        return;
      }
      if (val && field.type === "decimal" && !AMOUNT_PATTERN.test(val)) {
        newErrors[field.name] = "Enter a valid amount";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goToReview = () => {
    if (!validateFields() || isContinueDisabled || !breakdown) return;
    setStep(2);
  };

  const buildPayload = (): Record<string, unknown> | null => {
    if (!wallet || !capability) return null;
    const payload: Record<string, unknown> = {
      currency: wallet.currency,
      payout_type: capability.payout_type,
    };

    fields.forEach((field) => {
      if (field.readonly) return;

      if (field.type === "dual_decimal" && field.pair) {
        const primaryVal = values[field.name];
        const pairVal = values[field.pair.name];
        if (primaryVal) payload[field.name] = parseFloat(primaryVal.replace(/,/g, ""));
        else if (pairVal) payload[field.pair.name] = parseFloat(pairVal.replace(/,/g, ""));
        return;
      }

      if (field.type === "decimal") {
        const val = values[field.name];
        if (val) payload[field.name] = parseFloat(val.replace(/,/g, ""));
        return;
      }

      const val = values[field.name];
      if (val !== undefined && val !== "") payload[field.name] = val;
    });

    if (fields.some((f) => f.name === "save_as_beneficiary")) {
      payload.save_as_beneficiary = saveAsBeneficiary;
    }
    if (description.trim()) payload.description = description.trim();

    return payload;
  };

  const onSubmit = async () => {
    const payload = buildPayload();
    if (!payload) return;

    setSubmitting(true);
    try {
      const res = await fakePayoutApi.createPayout(payload);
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
    if (values.full_name) return values.full_name;
    if (values.account_name) return values.account_name;
    if (values.email) return values.email;
    return "Recipient";
  };

  const getRecipientSub = () => values.account_number || values.email || undefined;

  // A field shows a lookup spinner only if it's the readonly result of the
  // active capability's lookup (e.g. the resolved account/recipient name).
  const isFieldLookingUp = (field: CapabilityField) =>
    Boolean(field.readonly && lookup?.populates.includes(field.name) && lookupStatus === "loading");

  return (
    <div className="w-full">
      <div>
        <div className="w-full flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="cursor-pointer" aria-label="Go back">
            <BackArrowIcon />
          </button>
          <h1 className="body-md font-semibold mb-0 text-(--color-text-heading)">Send Funds</h1>
        </div>
        <span className="body-sm text-(--color-text-caption)">Transfer money quickly and securely.</span>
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
          <p className="body-sm text-(--color-text-caption)">Send is not available for this wallet.</p>
        </div>
      )}

      {!walletLoading && wallet && availableTabs.length > 0 && step === 1 && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
          <h1 className="body-md font-semibold text-(--color-text-heading)">Wallet</h1>

          <div className="w-full mt-6 p-6 rounded-[4px] border border-(--color-focus)">
            <div className="flex items-center">
              <span className="inline-flex mr-2">
                <CurrencyIcon currency={wallet.currency} />
              </span>
              <span className="body-sm">{CURRENCY_NAMES[wallet.currency] || wallet.currency}</span>
              <div className="w-[46px] h-[26px] p-[5px] bg-(--color-surface-success) rounded-[4px] ml-auto flex items-center justify-center">
                <span className="font-normal body-xs text-(--color-text-success)">Active</span>
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className="body-xs text-(--color-text-caption)">Available Balance:&nbsp;&nbsp;&nbsp;&nbsp;</span>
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
                onClick={() => setActiveTab(tab)}
                className={`h-[30px] min-w-max cursor-pointer pb-[2px] ${
                  activeTab === tab ? "border-b-2 border-b-(--color-focus)" : ""
                }`}
              >
                <span className="body-xs font-semibold text-(--color-text-heading)">
                  {capabilities?.[tab]?.label || tabFallbackLabel(tab, wallet.currency)}
                </span>
              </div>
            ))}
          </div>

          <BeneficiaryStrip beneficiaries={beneficiaries} onSelect={selectBeneficiary} />

          <hr className="border-gray-100 my-8" />

          <div className="space-y-4">
            {fields.filter(shouldRenderField).map((field) => (
              <DynamicField
                key={field.name}
                field={field}
                value={values[field.name] ?? ""}
                onChange={handleFieldChange}
                error={errors[field.name]}
                currencyCode={wallet.currency}
                pairValue={field.pair ? (values[field.pair.name] ?? "") : undefined}
                bankOptions={bankOptions}
                isLookingUp={isFieldLookingUp(field)}
              />
            ))}

            {activeTab === "other_wallet_transfer" && !values.to_currency && (
              <div className="rounded-[4px] border border-(--color-primary) bg-(--color-surface-page) px-4 py-3">
                <p className="body-xs font-semibold text-(--color-text-body)">Select recipient currency to continue</p>
                <p className="mt-1 text-[11px] text-(--color-text-caption)">
                  Choose the currency the recipient should receive before entering transfer details.
                </p>
              </div>
            )}

            {lookupStatus === "error" && (
              <p className="text-[11px] text-(--color-text-error)">Could not verify. Please check the details.</p>
            )}

            {fields.some((f) => f.name === "save_as_beneficiary") && (
              <Checkbox
                label="Save as Beneficiary"
                checked={saveAsBeneficiary}
                onChange={setSaveAsBeneficiary}
                className="my-8"
              />
            )}
          </div>

          {isBreakingDown && (
            <div className="flex items-center gap-1.5 text-xs text-(--color-text-caption) mt-4">
              <SpinnerIcon className="h-3 w-3" />
              Calculating fees...
            </div>
          )}

          {!isBreakingDown && breakdown && (
            <p className="body-xs font-semibold text-(--color-text-body) mt-4">
              {breakdown.rate_display && <>{breakdown.rate_display} · </>}
              Fee: <FormatCurrency amount={parseFloat(breakdown.total_fees ?? breakdown.fee_amount ?? "0")} code={wallet.currency} />
            </p>
          )}

          {insufficientFunds && (
            <p className="text-sm text-(--color-text-error) font-medium text-center mt-3">
              Insufficient funds to complete this transfer.
            </p>
          )}
          {limitError && !insufficientFunds && (
            <p className="text-[11px] text-(--color-text-error) mt-3">{limitError}</p>
          )}

          <button
            type="submit"
            disabled={isContinueDisabled}
            onClick={goToReview}
            className="w-full bg-(--color-surface-button-default) hover:bg-(--color-surface-button-hover) active:scale-[0.98] text-white font-semibold body-sm py-3.5 rounded-[4px] transition-all duration-150 shadow-md shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-8 cursor-pointer"
          >
            {isBreakingDown ? (
              <>
                <SpinnerIcon className="h-4 w-4 text-white" />
                <span>Loading...</span>
              </>
            ) : (
              <span>Continue</span>
            )}
          </button>
        </div>
      )}

      {!walletLoading && wallet && step === 2 && breakdown && (
        <div className="w-full lg:w-[600px] h-max mx-auto mt-8 p-8 border border-(--color-surface-page) bg-white">
          <SendReview
            breakdown={breakdown}
            walletCurrency={wallet.currency}
            recipientCurrency={values.to_currency || wallet.currency}
            recipientLabel={getRecipientLabel()}
            recipientSub={getRecipientSub()}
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
        successTitle="Transaction Successful"
        successMessage="Your transfer has been completed successfully."
        onConfirm={async (code) => {
          if (!payoutData) return { success: false };
          try {
            await fakePayoutApi.confirmPayout({ code });
            return { success: true };
          } catch (err) {
            return { success: false, message: getErrorMessage(err) };
          }
        }}
        onResend={async () => {
          if (!payoutData) return;
          await fakePayoutApi.resendOtp();
        }}
        onCancel={async () => {
          if (!payoutData) return;
          await fakePayoutApi.cancelPayout();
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
