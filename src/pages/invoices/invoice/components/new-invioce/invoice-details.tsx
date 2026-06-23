import { useFormContext, Controller } from "react-hook-form";
import Input from "@/components/shared/form/input";
import { currencies } from "@/utils/constants/mock-data";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";
import {
  BankIcon,
  CardIcon,
  CheckSquare,
  CurrencyIcon,
} from "@/components/shared/icons";
import Select from "@/components/shared/form/select";

const reminderOptions = [
  { value: "none", label: "No reminder" },
  { value: "3_days", label: "3 days before due" },
  { value: "7_days", label: "7 days before due" },
];

// TODO: Replace with data from API once ready
const PAYMENT_CURRENCIES = [
  {
    code: "CAD",
    label: "Canadian Dollars (CAD)",
    symbol: "C$",
    methods: [
      {
        id: "interac",
        name: "Interac",
        fee: "Instant transfer, $0.10 fee",
        icon: "bank",
      },
    ],
  },
  {
    code: "NGN",
    label: "Nigerian Naira (NGN)",
    symbol: "₦",
    methods: [
      {
        id: "bank_transfer",
        name: "Bank Transfer",
        fee: "Instant transfer, $0.10 fee",
        icon: "bank",
      },
      {
        id: "bank_card",
        name: "Bank Card",
        fee: "2.9% + $0.30 fee",
        icon: "card",
      },
    ],
  },
];

const WALLET_OPTIONS = [
  { value: "CAD", label: "CAD Wallet" },
  { value: "NGN", label: "NGN Wallet" },
  { value: "USD", label: "USD Wallet" },
];

const InvoiceDetails = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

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
              options={currencies}
              value={field.value}
              onChange={(e) => {
                field.onChange(e);
              }}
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
            {PAYMENT_CURRENCIES.map((cur) => {
              const isCurrencySelected = selectedCurrencies.includes(cur.code);
              return (
                <div key={cur.code}>
                  {/* Currency row */}
                  <button
                    type="button"
                    onClick={() => toggleCurrency(cur.code)}
                    className="w-full flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#FAFAFA] transition-colors"
                  >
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
                            className="w-full mb-5 flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#FAFAFA] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="text-[#514A68]">
                                {method.icon === "card" ? (
                                  <CardIcon />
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
                options={WALLET_OPTIONS}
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
