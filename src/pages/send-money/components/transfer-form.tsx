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
    setValues((prev) => ({ ...prev, [name]: value }));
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

    const clean = debouncedDriving.replace(/,/g, "");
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
  }, [debouncedDriving, lastEditedSide, wallet.currency, capability.payout_type, amountField, activeTab, values.to_currency, values.payment_rail, businessId]);

  const lookup = capability.lookup;
  const lookupRequires = useMemo(
    () => lookup ? (lookup.requires ?? (needsBankSelect ? ["bank_id", lookup.by] : [lookup.by])) : [],
    [lookup, needsBankSelect],
  );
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
    const allFilled = lookupRequires.every((r) => (currentValues[r] ?? "").trim() !== "");
    if (!allFilled) {
      setValues((prev) => {
        const next = { ...prev };
        lookup.populates.forEach((field) => { next[field] = ""; });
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

    const request = needsBankSelect && lookup.by === "account_number"
      ? payoutService.resolveAccount({ bank_id: currentValues.bank_id ?? "", account_number: currentValues.account_number ?? "" }, businessId)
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
            next[field] = "";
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
  }, [debouncedRequired, lookup, businessId, wallet.currency, values.to_currency, fields, lookupRequires, needsBankSelect]);

  const selectBeneficiary = (b: Beneficiary) => {
    const beneficiaryValues = getBeneficiaryFieldValues(b);
    const currencyOptions = fields.find((field) => field.name === "to_currency")?.options ?? [];
    setValues((prev) => ({
      ...(prev.amount ? { amount: prev.amount } : {}),
      ...(prev.amount_to ? { amount_to: prev.amount_to } : {}),
      ...(activeTab === "other_wallet_transfer"
        ? { to_currency: currencyOptions.includes(b.currency) ? b.currency : (prev.to_currency ?? "") }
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
      setLookupStatus("success");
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
    Boolean(field.readonly && lookup?.populates.includes(field.name) && lookupStatus === "loading");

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
        {fields.filter(shouldRenderField).map((field) => (
          <DynamicField
            key={field.name}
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

      {capability.payout_type === "external" && ["USD", "EUR", "GBP"].includes(wallet.currency) && !values.beneficiary_id && !fields.some((field) => field.name === "save_as_beneficiary") && (
        <label className="mt-5 flex cursor-pointer items-center gap-2 body-xs text-(--color-text-body)">
          <input
            type="checkbox"
            checked={values.save_as_beneficiary === "true"}
            onChange={(event) => handleFieldChange("save_as_beneficiary", event.target.checked ? "true" : "")}
          />
          Save this bank account as a beneficiary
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
          {breakdown.rate_display && <>{breakdown.rate_display} · </>}
          Fee: <FormatCurrency amount={breakdown.fee_amount} code={wallet.currency} />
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
