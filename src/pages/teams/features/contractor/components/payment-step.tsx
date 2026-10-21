import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Country } from "country-state-city";
import { format } from "date-fns";
import { getPaymentSummary } from "./payment-summary";
import DevicesField from "./devices-field";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  RATE_TYPES,
  PAYMENT_DUE_OPTIONS,
  PAY_FREQUENCIES,
  CURRENCIES,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";

const RowInfoIcon = () => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9.16732 12.4997V9.16634M9.16732 5.83301H9.17565M17.5007 9.16634C17.5007 13.7687 13.7697 17.4997 9.16732 17.4997C4.56494 17.4997 0.833984 13.7687 0.833984 9.16634C0.833984 4.56397 4.56494 0.833008 9.16732 0.833008C13.7697 0.833008 17.5007 4.56397 17.5007 9.16634Z"
      stroke="#514A68"
      strokeWidth="1.66667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-2.5 py-3 px-4 rounded border border-[#EBEBEF] text-xs font-medium bg-white">
    <span className="flex items-center gap-2.5 text-[#514A68]">
      <RowInfoIcon />
      {label}
    </span>
    <span className="text-[#1D1A27] text-sm">{value}</span>
  </div>
);

const AmountCard = ({
  label,
  amount,
  dateRange,
}: {
  label: string;
  amount: string;
  dateRange: string;
}) => (
  <div className="flex items-center justify-between gap-2.5 py-3 px-4 rounded border border-[#EBEBEF] bg-white">
    <span className="flex items-center gap-2.5 text-xs font-medium text-[#514A68]">
      <RowInfoIcon />
      {label}
    </span>
    <span className="text-right">
      <p className="text-sm font-semibold text-[#1D1A27]">{amount}</p>
      <p className="text-xs text-[#8B83A4] mt-0.5">{dateRange}</p>
    </span>
  </div>
);

const CYCLE_HELPER_TEXT: Record<string, string> = {
  monthly: "Cycle runs from 1st - last day of the month",
  weekly: "Cycle runs Monday - Sunday each week",
  biweekly: "Cycle runs every 2 weeks, Monday - Sunday",
  semimonthly: "Cycle runs twice a month",
};

const AMOUNT_TABS: {
  label: string;
  value: "calculated" | "full" | "custom";
}[] = [
  { label: "Calculated Amount", value: "calculated" },
  { label: "Full Amount", value: "full" },
  { label: "Custom Amount", value: "custom" },
];

const resolveLabel = (
  options: { label: string; value: string }[],
  value?: string,
) => options.find((o) => o.value === value)?.label ?? "Nil";

const PaymentStep = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors, dirtyFields },
  } = useFormContext<ContractorFullType>();

  const payRate = watch("pay_rate");
  const paymentDue = watch("payment_due");
  const country = watch("country");
  const payRateCurrency = watch("pay_rate_currency");

  const payFrequency = watch("pay_frequency");
  const amountType = watch("first_payment_amount_type") || "calculated";

  useEffect(() => {
    if (!dirtyFields.country) {
      return;
    }

    const countryCurrency = Country.getCountryByCode(country || "")?.currency;
    const supported = CURRENCIES.some((c) => c.value === countryCurrency);
    setValue("pay_rate_currency", supported ? countryCurrency! : "USD", {
      shouldDirty: true,
    });
  }, [country, setValue, dirtyFields]);

  const summary = getPaymentSummary(watch());
  const { cycle, workingDays: workingDaysFromStart, dateRange: dateRangeLabel } = summary;
  const rateAmount = Number(String(payRate || "").replace(/,/g, "")) || 0;
  const calculatedAmount = summary.calculated;

  return (
    <div className="space-y-6">
      <Controller
        name="rate_type"
        control={control}
        render={({ field }) => (
          <Select
            label="Contract Type"
            name="rate_type"
            options={RATE_TYPES}
            placeholder="Hourly"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.rate_type?.message}
          />
        )}
      />

      <div className="w-full">
        <label htmlFor="contractor-pay-rate" className="block text-xs md:text-sm font-semibold text-[#363146] mb-1">
          Pay Rate<span className="text-[#f04c4c]">*</span>
        </label>
        <p className="text-xs text-[#8B83A4] mb-2">
          Determine how much will be paid
        </p>
        <div className="flex items-center border border-[#DFDFEA] rounded overflow-hidden">
          <div className="shrink-0 relative">
            <div className="w-[1px] h-[60%] bg-[#eadfe1] absolute right-0 top-1/2 transform -translate-y-1/2"></div>
            <Controller
              name="pay_rate_currency"
              control={control}
              render={({ field }) => (
                <select
                  aria-label="Pay rate currency"
                  className="py-2.5 pl-3 pr-1.5 text-xs font-semibold text-[#363146] outline-none bg-transparent"
                  value={field.value}
                  onChange={field.onChange}>
                  {CURRENCIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
          <input
            id="contractor-pay-rate"
            type="text"
            placeholder="120,000"
            className="flex-1 px-3 py-2.5 text-sm text-[#363146] outline-none placeholder:text-[#A8A3BC] placeholder:text-xs"
            {...register("pay_rate")}
          />
        </div>
        {errors.pay_rate?.message && (
          <p className="text-[10px] md:text-xs mt-1.5 text-[#f04c4c]">
            {errors.pay_rate.message}
          </p>
        )}
      </div>

      <Controller
        name="pay_frequency"
        control={control}
        render={({ field }) => (
          <Select
            label="Pay Frequency"
            name="pay_frequency"
            options={PAY_FREQUENCIES}
            placeholder="Monthly"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.pay_frequency?.message}
          />
        )}
      />

      <Controller
        name="payment_due"
        control={control}
        render={({ field }) => (
          <Select
            label="Payment Due"
            name="payment_due"
            options={PAYMENT_DUE_OPTIONS}
            placeholder="Same Day"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.payment_due?.message}
            optional
            helperText={
              CYCLE_HELPER_TEXT[payFrequency] ?? CYCLE_HELPER_TEXT.monthly
            }
          />
        )}
      />

      <Input
        label="First Payment Date"
        type="date"
        placeholder="DD/MM/YYYY"
        helperText="Determine when contractor get first payment"
        errorMessage={errors.first_payment_date?.message}
        optional
        {...register("first_payment_date")}
      />

      {cycle && (
        <div className="space-y-2">
          <InfoRow
            label="Cycle start date"
            value={format(cycle.start, "do, MMMM yyyy")}
          />
          <InfoRow
            label="Cycle end date"
            value={format(cycle.end, "do, MMMM yyyy")}
          />
          <InfoRow
            label="Payment Due"
            value={resolveLabel(PAYMENT_DUE_OPTIONS, paymentDue)}
          />
        </div>
      )}

      <div>
        <p className="text-sm font-semibold text-[#363146] mb-3">
          First Payment Amount
        </p>
        <Controller
          name="first_payment_amount_type"
          control={control}
          render={({ field }) => (
            <div role="tablist" aria-label="First payment amount" className="flex items-center justify-between gap-2 border-b border-[#EBEBEF]">
              {AMOUNT_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={amountType === tab.value}
                  aria-controls="first-payment-panel"
                  tabIndex={amountType === tab.value ? 0 : -1}
                  onKeyDown={(event) => {
                    const index = AMOUNT_TABS.findIndex((item) => item.value === amountType);
                    const next = event.key === "ArrowRight" ? (index + 1) % 3
                      : event.key === "ArrowLeft" ? (index + 2) % 3
                      : event.key === "Home" ? 0 : event.key === "End" ? 2 : -1;
                    if (next < 0) return;
                    event.preventDefault();
                    field.onChange(AMOUNT_TABS[next].value);
                    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
                  }}
                  onClick={() => field.onChange(tab.value)}
                  className={`pb-2 text-xs text-[#363146] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                    amountType === tab.value
                      ? " border-[#3C329D]"
                      : " border-transparent"
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        />

        <div id="first-payment-panel" role="tabpanel" aria-label={`${amountType} payment amount`}>
        {amountType === "custom" ? (
          <div className="mt-3">
            <p className="text-xs text-[#8B83A4] mb-3">Enter the initial payment amount for the contractor here.</p>
            <Controller
              name="custom_payment_amount"
              control={control}
              render={({ field }) => (
                <div>
                  <div className="flex items-center rounded border border-[#DFDFEA]">
                    <select aria-label="Custom payment currency" className="bg-transparent px-3 py-2.5 text-xs text-[#363146]" value={payRateCurrency} onChange={(event) => setValue("pay_rate_currency", event.target.value, { shouldDirty: true })}>
                      {CURRENCIES.map((currency) => <option key={currency.value} value={currency.value}>{currency.value}</option>)}
                    </select>
                    <input aria-label="Custom first payment amount" inputMode="decimal" placeholder="120,000" className="min-w-0 flex-1 border-l border-[#DFDFEA] px-3 py-2 text-sm outline-none" name={field.name} value={field.value || ""} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />
                  </div>
                  {errors.custom_payment_amount?.message && <p role="alert" className="mt-1.5 text-xs text-[#f04c4c]">{errors.custom_payment_amount.message}</p>}
                </div>
              )}
            />
          </div>
        ) : (
          <>
            <p className="text-xs text-[#8B83A4] mt-3 mb-2">
              {amountType === "full"
                ? "The full amount will be paid on first payment."
                : "First payment is calculated from contractor's start date to payment cycle end date"}
            </p>
            {amountType === "full" ? (
              <div className="mt-3 rounded border border-[#DFDFEA] px-4 py-3 text-sm text-[#363146]">{payRateCurrency} {rateAmount.toLocaleString()}</div>
            ) : summary.requiresHours ? (
              <p className="mt-3 text-xs text-[#8B83A4]">Add working hours per week in Contract Details to calculate the hourly payment.</p>
            ) : cycle && (
              <AmountCard
                label={`${workingDaysFromStart} Working Days`}
                amount={`${payRateCurrency || "CAD"} ${calculatedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                dateRange={dateRangeLabel}
              />
            )}
          </>
        )}
        </div>
      </div>
      <DevicesField />
    </div>
  );
};

export default PaymentStep;
