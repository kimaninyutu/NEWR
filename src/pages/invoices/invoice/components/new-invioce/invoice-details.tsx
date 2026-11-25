import { useState, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useSelector } from "react-redux";
import { invoiceService } from "@/api/services/invoice.services";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import Input from "@/components/shared/form/input";
import Button from "@/components/shared/form/button";
import { currencies } from "@/utils/constants/mock-data";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";
import {
  BankIcon,
  CardIcon,
  WalletIcon,
  CheckSquare,
  CurrencyIcon,
} from "@/components/shared/icons";
import Select from "@/components/shared/form/select";
import { useModal } from "@/utils/hooks/useModal";
import AddInteracEmailModal from "@/pages/accounts/components/interac-email/add-interac-email-modal";
import type { BusinessInteracEmailStatus } from "@/utils/lib/types/wallet.types";
import { isCadPaused } from "@/pages/accounts/components/cad-paused";

const reminderOptions = [
  { value: "none", label: "No reminder" },
  { value: "3_days", label: "3 days before due" },
  { value: "7_days", label: "7 days before due" },
];

interface PaymentCurrency {
  code: string;
  label: string;
  symbol: string;
  methods: { id: string; name: string; fee: string; icon: string }[];
  interacStatus?: {
    status: BusinessInteracEmailStatus | null;
    accountId: string;
  } | null;
}

const InvoiceDetails = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

  const businessId = useSelector(selectBusinessId) as string;
  const { openModal } = useModal();
  const [paymentCurrencies, setPaymentCurrencies] = useState<PaymentCurrency[]>(
    [],
  );
  const [walletOptions, setWalletOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await invoiceService.getPaymentOptions(businessId);
        const wallets = res.data.data.wallets.filter(
          (w) => !isCadPaused(w.currency),
        );

        setWalletOptions(
          wallets.map((w) => ({
            value: w.account_id,
            label: `${w.account_name} (${w.currency})`,
          })),
        );

        const curMap: Record<string, PaymentCurrency> = {};
        wallets.forEach((w) => {
          if (!curMap[w.currency]) {
            curMap[w.currency] = {
              code: w.currency,
              label: `${w.currency} Wallet`,
              symbol:
                w.currency === "NGN"
                  ? "₦"
                  : w.currency === "CAD"
                    ? "C$"
                    : w.currency,
              methods: [],
            };
          }
          if (w.currency === "CAD" && !w.methods.includes("interac")) {
            curMap[w.currency].interacStatus = {
              status: w.interac_email_status ?? null,
              accountId: w.account_id,
            };
          }
          w.methods.forEach((m) => {
            if (
              !curMap[w.currency].methods.find((existing) => existing.id === m)
            ) {
              curMap[w.currency].methods.push({
                id: m,
                name:
                  m === "bank_transfer"
                    ? "Bank Transfer"
                    : m === "card"
                      ? "Bank Card"
                      : m === "interac"
                        ? "Interac e-Transfer"
                        : m,
                fee:
                  m === "bank_transfer"
                    ? "Instant transfer, $0.10 fee"
                    : m === "interac"
                      ? "No fee"
                      : "2.9% + $0.30 fee",
                icon:
                  m === "card" ? "card" : m === "interac" ? "interac" : "bank",
              });
            }
          });
        });
        setPaymentCurrencies(Object.values(curMap));
      } catch (error) {
        console.error("Failed to fetch payment options", error);
      }
    };
    if (businessId) {
      fetchOptions();
    }
  }, [businessId, refreshKey]);

  const selectedCurrencies = watch("payment_receiving_currencies") ?? [];
  const selectedMethods = watch("payment_receiving_methods") ?? {};

  const toggleCurrency = (code: string) => {
    const updated = selectedCurrencies.includes(code)
      ? selectedCurrencies.filter((c) => c !== code)
      : [...selectedCurrencies, code];
    setValue("payment_receiving_currencies", updated, { shouldValidate: true });

    // Clear methods for this currency if unchecking
    if (selectedCurrencies.includes(code)) {
      const updatedMethods = { ...selectedMethods };
      delete updatedMethods[code];
      setValue("payment_receiving_methods", updatedMethods);
    }
  };

  const toggleMethod = (currencyCode: string, methodId: string) => {
    const current = selectedMethods[currencyCode] ?? [];
    const updated = current.includes(methodId)
      ? current.filter((m) => m !== methodId)
      : [...current, methodId];
    setValue("payment_receiving_methods", {
      ...selectedMethods,
      [currencyCode]: updated,
    });
  };

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Invoice Details
      </h2>

      <div className="space-y-5">
        <Input
          label="Invoice Number"
          placeholder="INV-2026-001"
          optional
          helperText="Leave blank to auto-generate when the invoice is sent"
          {...register("invoice_number")}
          errorMessage={errors.invoice_number?.message}
        />

        <Input
          label="Invoice Title"
          placeholder="Web Development"
          {...register("invoice_title")}
          errorMessage={errors.invoice_title?.message}
        />

        <Controller
          name="currency"
          control={control}
          render={({ field }) => (
            <Select
              name="currency"
              label="Currency"
              options={currencies.filter((c) => !isCadPaused(c.value))}
              value={field.value}
              onChange={(e) => {
                field.onChange(e);
              }}
              placeholder="Select currency"
              errorMessage={errors.currency?.message}
            />
          )}
        />

        <Input
          type="date"
          label="Due Date"
          {...register("due_date")}
          errorMessage={errors.due_date?.message}
        />

        <Controller
          name="reminder"
          control={control}
          render={({ field }) => (
            <Select
              name="reminder"
              label="Reminder"
              options={reminderOptions}
              value={field.value ?? "none"}
              onChange={field.onChange}
            />
          )}
        />

        {/* ── Payment Receiving Options ── */}
        <div className="pt-2">
          <h3 className="text-base font-semibold text-[#1D1A27] mb-1">
            Payment Receiving Options
          </h3>
          <p className="text-sm text-[#514A68] mb-4">
            Choose the currency and payment method your client will use to pay
            this invoice
          </p>

          <div className="space-y-2">
            {paymentCurrencies.map((cur) => {
              const isCurrencySelected = selectedCurrencies.includes(cur.code);
              return (
                <div key={cur.code}>
                  {/* Currency row */}
                  <button
                    type="button"
                    onClick={() => toggleCurrency(cur.code)}
                    className="w-full flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#FAFAFA] transition-colors">
                    <div className="flex items-center gap-3">
                      <CurrencyIcon symbol={cur.symbol} />
                      <span className="text-sm font-medium text-[#1D1A27]">
                        {cur.label}
                      </span>
                    </div>
                    <CheckSquare checked={isCurrencySelected} />
                  </button>

                  {/* Payment methods — visible only when currency is selected */}
                  {isCurrencySelected && (
                    <div className="my-5">
                      <p className="text-sm text-[#64748B] mb-4">
                        Select payment method for this currency
                      </p>
                      {cur.methods.map((method) => {
                        const isMethodSelected = (
                          selectedMethods[cur.code] ?? []
                        ).includes(method.id);
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => toggleMethod(cur.code, method.id)}
                            className="w-full mb-5 flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#FAFAFA] transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="text-[#514A68]">
                                {method.icon === "card" ? (
                                  <CardIcon />
                                ) : method.icon === "interac" ? (
                                  <WalletIcon />
                                ) : (
                                  <BankIcon />
                                )}
                              </div>
                              <span className="text-sm font-medium text-[#1D1A27]">
                                {method.name}
                              </span>
                              <span className="text-xs text-[#8B83A4]">
                                {method.fee}
                              </span>
                            </div>
                            <CheckSquare checked={isMethodSelected} />
                          </button>
                        );
                      })}

                      {cur.interacStatus && (
                        <div className="w-full mb-5 flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded-lg bg-white">
                          <div className="flex items-center gap-3">
                            <div className="text-[#514A68]">
                              <WalletIcon />
                            </div>
                            <span className="text-sm font-medium text-[#1D1A27]">
                              Interac e-Transfer
                            </span>
                            {cur.interacStatus.status === "processing" ||
                            cur.interacStatus.status === "pending_verification" ||
                            cur.interacStatus.status === null ? (
                              <span className="text-xs font-medium text-(--color-text-warning) bg-[#FFF6E9] rounded px-2 py-1">
                                Under review
                              </span>
                            ) : cur.interacStatus.status === "rejected" ? (
                              <span className="text-xs font-medium text-(--color-text-error) bg-[#FDE9E7] rounded px-2 py-1">
                                Setup required
                              </span>
                            ) : null}
                          </div>
                          {cur.interacStatus.status !== "pending_verification" &&
                            cur.interacStatus.status !== "processing" && (
                              <Button
                                type="button"
                                variant="SECONDARY"
                                color="WHITE"
                                size="SMALL"
                                className="w-fit"
                                onClick={() =>
                                  openModal(
                                    <AddInteracEmailModal
                                      currency="CAD"
                                      interacEmailStatus={cur.interacStatus!.status}
                                      onLinked={() => setRefreshKey((k) => k + 1)}
                                    />,
                                  )
                                }>
                                {cur.interacStatus.status === "rejected"
                                  ? "Try a Different Email"
                                  : "Add Email"}
                              </Button>
                            )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Preferred Deposit Wallet ── */}
        <div className="pt-2">
          <h3 className="text-base font-semibold text-[#1D1A27] mb-1">
            Preferred Deposit Wallet
          </h3>
          <p className="text-sm text-[#514A68] mb-4">
            Choose the wallet to receive payment. Currency conversion rates may
            apply.
          </p>

          <Controller
            name="deposit_wallet"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <Select
                {...field}
                label="Preferred Deposit Wallet"
                optional
                options={walletOptions}
                errorMessage={error?.message}
                placeholder="Default currency wallet"
              />
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetails;
