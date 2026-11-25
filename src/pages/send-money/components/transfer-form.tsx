/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useRef, useState } from "react";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import { getAmountLimitError } from "@/utils/lib/wallet-limits";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { payoutService } from "@/api/services/payout.service";
import type { WalletData, CapabilityField, WalletCapability } from "@/utils/lib/types/wallet.types";
import type { Beneficiary, Bank, PayoutBreakdown } from "@/utils/lib/types/payout.types";
import type { SelectOption } from "@/components/shared/form/select";
import { getBeneficiaryDisplayName, getBeneficiaryFieldValues } from "@/utils/lib/beneficiary-display";
import { SpinnerIcon } from "@/components/shared/icons";
import FormatCurrency from "@/components/shared/format-currency";
import DynamicField from "./dynamic-field";
import BeneficiaryStrip from "./beneficiary-strip";

type LookupStatus = "idle" | "loading" | "success" | "error";

const AMOUNT_PATTERN = /^\d{1,3}(,\d{3})*(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/;

interface TransferFormProps {
  wallet: WalletData;
  businessId: string;
  capability: WalletCapability;
  activeTab: string;
  onContinue: (values: Record<string, string>, breakdown: PayoutBreakdown) => void;
}

const TransferForm = ({ wallet, businessId, capability, activeTab, onContinue }: TransferFormProps) => {
  const fields = capability.fields;
  const hasAccountOwnership = fields.some((field) => field.name === "account_owner_type");
  const amountField = useMemo(
    () => fields.find((f) => f.type === "decimal" || f.type === "dual_decimal"),
    [fields],
  );

  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastEditedSide, setLastEditedSide] = useState<"from" | "to">("from");

  const [breakdown, setBreakdown] = useState<PayoutBreakdown | null>(null);
  const [isBreakingDown, setIsBreakingDown] = useState(false);

  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [lookupStatus, setLookupStatus] = useState<LookupStatus>("idle");
  const [lookupErrorMessage, setLookupErrorMessage] = useState("");
  const [selectedBeneficiaryName, setSelectedBeneficiaryName] = useState("");

  useEffect(() => {
    let ignore = false;
    payoutService
      .listBeneficiaries({ currency: wallet.currency, transfer_method: capability.transfer_method }, businessId)
      .then((res) => {
        if (!ignore) setBeneficiaries(res.data.data ?? []);
      })
      .catch(() => {
        if (!ignore) setBeneficiaries([]);
      });
    return () => {
      ignore = true;
    };
  }, [wallet.currency, capability.transfer_method, businessId]);

  const needsBankSelect = fields.some((f) => f.type === "select" && f.name === "bank_id");
  const lookup = capability.lookup;
  const lookupRequires = useMemo(
    () => lookup ? (lookup.requires?.length ? lookup.requires : (needsBankSelect ? ["bank_id", lookup.by] : [lookup.by])) : [],
    [lookup, needsBankSelect],
  );
  useEffect(() => {
    if (!needsBankSelect) return;
    let ignore = false;
    payoutService
      .listBanks({ currency: wallet.currency, country: "NG" }, businessId)
      .then((res) => {
        if (!ignore) setBanks(res.data.data.banks ?? []);
      })
      .catch(() => {
        if (!ignore) setBanks([]);
      });
    return () => {
      ignore = true;
    };
  }, [needsBankSelect, wallet.currency, businessId]);

  const bankOptions: SelectOption[] = banks.map((b) => ({ label: b.name, value: String(b.id) }));

  const handleFieldChange = (name: string, value: string) => {
    if (lookupRequires.includes(name)) {
      setSelectedBeneficiaryName("");
      setLookupStatus("idle");
      setLookupErrorMessage("");
    }
    const destinationChanged = name === "to_currency" && value !== values.to_currency;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (destinationChanged && amountField) {
        next[amountField.name] = "";
        if (amountField.pair) next[amountField.pair.name] = "";
      }
      return next;
    });
    if (destinationChanged) {
      setBreakdown(null);
      setIsBreakingDown(false);
      setLastEditedSide("from");
    }
    setErrors((prev) => ({ ...prev, [name]: "" }));
    if (amountField?.pair && name === amountField.pair.name) setLastEditedSide("to");
    else if (amountField && name === amountField.name) setLastEditedSide("from");
  };

  const primaryRaw = amountField ? (values[amountField.name] ?? "") : "";
  const pairRaw = amountField?.pair ? (values[amountField.pair.name] ?? "") : "";
  const drivingRaw = lastEditedSide === "to" ? pairRaw : primaryRaw;
  const debouncedDriving = useDebouncedValue(drivingRaw, 500);

  useEffect(() => {
    if (!amountField) return;

    // Invalidate the previous quote immediately, before the debounce settles.
    if (drivingRaw !== debouncedDriving) {
      setBreakdown(null);
      setIsBreakingDown(false);
      return;
    }

    const clean = debouncedDriving.replace(/,/g, "");
    if (!clean || Number.isNaN(Number(clean))) {
      setBreakdown(null);
      setIsBreakingDown(false);
      return;
    }

    if (activeTab === "other_wallet_transfer" && !values.to_currency) {
      setBreakdown(null);
      setIsBreakingDown(false);
      return;
    }

    let ignore = false;
    setIsBreakingDown(true);

    payoutService
      .breakdown(
        {
          currency: wallet.currency,
          payout_type: capability.payout_type,
          payment_rail: values.payment_rail || undefined,
          to_currency: activeTab === "other_wallet_transfer" ? values.to_currency : undefined,
          ...(lastEditedSide === "to" ? { amount_to: clean } : { amount: clean }),
        },
        businessId,
      )
      .then((res) => {
        if (ignore) return;
        const data = res.data.data;
        setBreakdown(data);
        if (amountField.pair) {
          if (lastEditedSide === "to") {
            setValues((prev) => ({ ...prev, [amountField.name]: String(data.amount) }));
          } else {
            setValues((prev) => ({ ...prev, [amountField.pair!.name]: String(data.recipient_gets) }));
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
  }, [drivingRaw, debouncedDriving, lastEditedSide, wallet.currency, capability.payout_type, amountField, activeTab, values.to_currency, values.payment_rail, businessId]);

  const requiredJoined = lookupRequires.map((r) => values[r] ?? "").join("|");
  const debouncedRequired = useDebouncedValue(requiredJoined, 500);

  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  });

  useEffect(() => {
    if (!lookup) {
      setLookupStatus("idle");
      return;
    }
    const currentValues = valuesRef.current;
    if (currentValues.beneficiary_id) {
      setLookupStatus("success");
      return;
    }
    if (requiredJoined !== debouncedRequired) {
      setLookupStatus("idle");
      return;
    }
    const allFilled = lookupRequires.every((r) => (currentValues[r] ?? "").trim() !== "");
    if (!allFilled) {
      setValues((prev) => {
        const next = { ...prev };
        (lookup.populates ?? []).forEach((field) => {
          next[field] = ["name", "full_name", "account_name"].includes(field) ? selectedBeneficiaryName : "";
        });
        return next;
      });
      setLookupStatus("idle");
      return;
    }

    const lookupField = fields.find((field) => field.name === lookup.by);
    const lookupValue = currentValues[lookup.by] ?? "";
    if (lookupField?.pattern && !new RegExp(lookupField.pattern).test(lookupValue)) {
      setLookupErrorMessage(lookupField.validation_message || `Enter a valid ${lookupField.label.toLowerCase()}`);
      setLookupStatus("error");
      return;
    }

    let ignore = false;
    setLookupStatus("loading");
    setLookupErrorMessage("");

    const request = lookup.endpoint === "banks/resolve-account"
      ? payoutService.resolveAccount(
          {
            bank_id: currentValues.bank_id ?? "",
            account_number: currentValues.account_number ?? "",
            currency: currentValues.to_currency ?? wallet.currency,
          },
          businessId,
        )
      : payoutService.lookupUser(
          { recipient: currentValues.recipient ?? "", currency: currentValues.to_currency ?? wallet.currency },
          businessId,
        );

    request
      .then((res) => {
        if (ignore) return;
        const source = res.data.data as Record<string, unknown>;
        const resolvedName = (source.full_name as string) || (source.name as string) || (source.account_name as string) || "";

        setValues((prev) => {
          const next = { ...prev };
          (lookup.populates ?? []).forEach((field) => {
            next[field] = typeof source[field] === "string" ? source[field] as string : resolvedName;
          });
          return next;
        });
        setLookupStatus("success");
      })
      .catch((err) => {
        if (ignore) return;
        setValues((prev) => {
          const next = { ...prev };
          (lookup.populates ?? []).forEach((field) => {
            next[field] = ["name", "full_name", "account_name"].includes(field) ? selectedBeneficiaryName : "";
          });
          return next;
        });
        setLookupErrorMessage(getErrorMessage(err));
        setLookupStatus("error");
      });

    return () => {
      ignore = true;
    };
    // Only re-run when the debounced required-field values actually change —
    // `values` itself isn't a dep because this effect's own setValues() calls
    // (populating the resolved name) would otherwise re-trigger it in a loop.
  }, [requiredJoined, debouncedRequired, lookup, businessId, wallet.currency, values.to_currency, values.beneficiary_id, fields, lookupRequires, needsBankSelect, selectedBeneficiaryName]);

  const selectBeneficiary = (b: Beneficiary) => {
    const beneficiaryValues = getBeneficiaryFieldValues(b);
    setSelectedBeneficiaryName(getBeneficiaryDisplayName(b) || "");
    setValues((prev) => ({
      ...(prev.amount ? { amount: prev.amount } : {}),
      ...(prev.amount_to ? { amount_to: prev.amount_to } : {}),
      ...(prev.description ? { description: prev.description } : {}),
      ...(activeTab === "other_wallet_transfer"
        ? { to_currency: prev.to_currency ?? "" }
        : {}),
      ...beneficiaryValues,
    }));
    setErrors({});
    setLookupErrorMessage("");
    setLookupStatus("idle");

    const populates = lookup?.populates ?? [];
    const nameAlreadyKnown = getBeneficiaryDisplayName(b);
    if (populates.length > 0 && nameAlreadyKnown) {
      setValues((prev) => {
        const next = { ...prev };
        populates.forEach((f) => {
          next[f] = nameAlreadyKnown;
        });
        return next;
      });
    }
  };

  const shouldRenderField = (field: CapabilityField) => {
    if (values.beneficiary_id) {
      return field.type === "decimal" || field.type === "dual_decimal";
    }
    if (hasAccountOwnership && (field.name === "first_name" || field.name === "last_name") && values.account_owner_type !== "individual") {
      return false;
    }
    if (hasAccountOwnership && field.name === "business_name" && values.account_owner_type !== "business") {
      return false;
    }
    if (activeTab !== "other_wallet_transfer") return true;
    if (field.name === "to_currency") return true;
    return Boolean(values.to_currency);
  };

  const limitError = (() => {
    if (!amountField) return null;
    // wallet.limits/wallet.currency are always source-side, so validate the
    // primary field — the breakdown effect keeps it synced to the converted
    // source-currency amount even when the user edited the "to" side.
    const raw = values[amountField.name] ?? "";
    const amt = Number(raw.replace(/,/g, ""));
    return getAmountLimitError(amt, wallet.limits, wallet.currency, "transfer");
  })();
  const insufficientFunds = Boolean(breakdown?.insufficient_funds);
  const isContinueDisabled =
    !amountField ||
    !breakdown ||
    drivingRaw !== debouncedDriving ||
    isBreakingDown ||
    insufficientFunds ||
    Boolean(limitError) ||
    Boolean(breakdown?.limit_exceeded) ||
    (Boolean(lookup) && !values.beneficiary_id && lookupRequires.some((field) => !(values[field] ?? "").trim())) ||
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
        return;
      }
      if (val && field.pattern && !new RegExp(field.pattern).test(val)) {
        newErrors[field.name] = field.validation_message || `Enter a valid ${field.label.toLowerCase()}`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateFields() || isContinueDisabled || !breakdown) return;
    onContinue(values, breakdown);
  };

  const isFieldLookingUp = (field: CapabilityField) =>
    Boolean(field.readonly && lookup?.populates?.includes(field.name) && lookupStatus === "loading");

  const isOtherWallet = activeTab === "other_wallet_transfer";
  const visibleFields = fields.filter(shouldRenderField);
  const orderedFields = isOtherWallet
    ? [...visibleFields].sort((a, b) => {
        const order = (field: CapabilityField) => field.name === "to_currency" ? 0 : field === amountField ? 1 : field.name === "save_as_beneficiary" ? 3 : 2;
        return order(a) - order(b);
      })
    : visibleFields;

  return (
    <>
      <BeneficiaryStrip beneficiaries={beneficiaries} onSelect={selectBeneficiary} />

      {values.beneficiary_id && (
        <div className="mx-5 mt-4 flex items-center justify-between rounded-[4px] border border-(--color-primary) bg-(--color-surface-page) px-4 py-3">
          <div>
            <p className="body-xs font-semibold text-(--color-text-body)">{values.name || "Saved beneficiary"}</p>
            <p className="mt-1 text-[11px] text-(--color-text-caption)">
              {values.payment_rail?.toUpperCase()} {values.account_number_display ? `· ${values.account_number_display}` : ""}
            </p>
          </div>
          <button type="button" className="body-xs font-semibold text-(--color-focus) cursor-pointer" onClick={() => setValues((prev) => ({ ...(prev.amount ? { amount: prev.amount } : {}), ...(prev.amount_to ? { amount_to: prev.amount_to } : {}) }))}>
            Use new account
          </button>
        </div>
      )}

      <hr className="border-gray-100 my-8" />

      <div className="space-y-4">
        {orderedFields.map((field) => (
          <div key={field.name}>
            {isOtherWallet && field.readonly && !field.required && lookup?.populates?.includes(field.name) ? (
              <div className="body-xs text-(--color-text-caption)" aria-live="polite">
                {isFieldLookingUp(field) ? (
                  <span className="inline-flex items-center gap-2">
                    <SpinnerIcon className="h-3 w-3" />Verifying recipient...
                  </span>
                ) : values[field.name]}
              </div>
            ) : (
              <DynamicField
                field={field}
                value={values[field.name] ?? ""}
                onChange={handleFieldChange}
                error={errors[field.name]}
                currencyCode={wallet.currency}
                pairValue={field.pair ? (values[field.pair.name] ?? "") : undefined}
                pairCurrencyCode={field.pair ? (values.to_currency || values[field.pair.currency] || field.pair.currency) : undefined}
                bankOptions={bankOptions}
                isLookingUp={isFieldLookingUp(field)}
              />
            )}
            {isOtherWallet && field === amountField && (
              <div className="mt-6 rounded-[4px] bg-[#F0F4F8] px-4 py-3 text-center body-xs font-semibold text-(--color-text-body)" aria-live="polite">
                {isBreakingDown ? "Calculating exchange rate..." : breakdown?.rate_display
                  ? `Exchange Rate: ${breakdown.rate_display}`
                  : breakdown?.exchange_rate ? `Exchange Rate: ${breakdown.exchange_rate}`
                  : "Enter an amount to see the exchange rate"}
              </div>
            )}
          </div>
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
          <p className="text-[11px] text-(--color-text-error)">
            {lookupErrorMessage || "Could not verify. Please check the details."}
          </p>
        )}
      </div>

      {(isOtherWallet || (capability.payout_type === "external" && ["USD", "EUR", "GBP"].includes(wallet.currency))) && !values.beneficiary_id && !fields.some((field) => field.name === "save_as_beneficiary") && (!isOtherWallet || Boolean(values.to_currency)) && (
        <label className="mt-5 flex cursor-pointer items-center gap-2 body-xs text-(--color-text-body)">
          <input
            type="checkbox"
            checked={values.save_as_beneficiary === "true"}
            onChange={(event) => handleFieldChange("save_as_beneficiary", event.target.checked ? "true" : "")}
          />
          {isOtherWallet ? "Save as Beneficiary" : "Save this bank account as a beneficiary"}
        </label>
      )}

      {isBreakingDown && (
        <div className="flex items-center gap-1.5 text-xs text-(--color-text-caption) mt-4">
          <SpinnerIcon className="h-3 w-3" />
          Calculating fees...
        </div>
      )}

      {capability.show_breakdown && !isBreakingDown && breakdown && (
        <p className="body-xs font-semibold text-(--color-text-body) mt-4">
          Fee: <FormatCurrency amount={breakdown.fee_amount} code={wallet.currency} />
          {" · Total debit: "}<FormatCurrency amount={breakdown.total_debit} code={wallet.currency} />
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
        onClick={handleContinue}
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
    </>
  );
};

export default TransferForm;
