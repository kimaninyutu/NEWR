import { useEffect, useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Country } from "country-state-city";
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isWeekend,
  parseISO,
  setDate,
  startOfMonth,
  startOfWeek,
} from "date-fns";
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
  <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9.16732 12.4997V9.16634M9.16732 5.83301H9.17565M17.5007 9.16634C17.5007 13.7687 13.7697 17.4997 9.16732 17.4997C4.56494 17.4997 0.833984 13.7687 0.833984 9.16634C0.833984 4.56397 4.56494 0.833008 9.16732 0.833008C13.7697 0.833008 17.5007 4.56397 17.5007 9.16634Z"
      stroke="#514A68"
      strokeWidth="1.66667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => (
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

const AMOUNT_TABS: { label: string; value: "calculated" | "full" | "custom" }[] = [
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
    formState: { errors },
  } = useFormContext<ContractorFullType>();

  const startDate = watch("start_date");
  const firstPaymentDate = watch("first_payment_date");
  const payRate = watch("pay_rate");
  const paymentDue = watch("payment_due");

  // Pay rate currency defaults from the country picked in Personal Details,
  // but only when that country's currency is one GET /hires/metadata
  // actually accepts (currently CAD/GBP/NGN/USD) — any other country
  // currency (e.g. EUR) would pass client validation but 422 on submit,
  // so we fall back to USD and let the user override via the dropdown.
  const country = watch("country");
  const payRateCurrency = watch("pay_rate_currency");

  useEffect(() => {
    const countryCurrency = Country.getCountryByCode(country || "")?.currency;
    const supported = CURRENCIES.some((c) => c.value === countryCurrency);
    setValue("pay_rate_currency", supported ? countryCurrency! : "USD", {
      shouldDirty: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, setValue]);
  const payFrequency = watch("pay_frequency");
  const rateType = watch("rate_type");
  const amountType = watch("first_payment_amount_type") || "calculated";

  const cycle = useMemo(() => {
    const ref = parseISO(firstPaymentDate || startDate || "");
    if (isNaN(ref.getTime())) return null;

    if (payFrequency === "weekly") {
      return {
        start: startOfWeek(ref, { weekStartsOn: 1 }),
        end: endOfWeek(ref, { weekStartsOn: 1 }),
      };
    }

    if (payFrequency === "biweekly") {
      const start = startOfWeek(ref, { weekStartsOn: 1 });
      return { start, end: addDays(start, 13) };
    }

    if (payFrequency === "semimonthly") {
      return ref.getDate() <= 15
        ? { start: startOfMonth(ref), end: setDate(ref, 15) }
        : { start: setDate(ref, 16), end: endOfMonth(ref) };
    }

    return { start: startOfMonth(ref), end: endOfMonth(ref) };
  }, [firstPaymentDate, startDate, payFrequency]);

  const workingDaysFromStart = useMemo(() => {
    if (!cycle) return 0;
    const contractStart = parseISO(startDate || "");
    const rangeStart =
      !isNaN(contractStart.getTime()) && contractStart > cycle.start
        ? contractStart
        : cycle.start;
    if (rangeStart > cycle.end) return 0;
    return eachDayOfInterval({ start: rangeStart, end: cycle.end }).filter(
      (d) => !isWeekend(d),
    ).length;
  }, [cycle, startDate]);

  const totalWorkDaysInCycle = useMemo(() => {
    if (!cycle) return 0;
    return eachDayOfInterval({ start: cycle.start, end: cycle.end }).filter(
      (d) => !isWeekend(d),
    ).length;
  }, [cycle]);

  const rateAmount = Number(String(payRate || "").replace(/,/g, "")) || 0;

  // pay_rate's unit depends on rate_type, so it can only be prorated across
  // elapsed workdays for types where a day count is well-defined: daily
  // rates convert 1:1, weekly assumes a standard 5-day week, and monthly
  // divides evenly across the cycle's workdays. Hourly needs hours-worked
  // data we don't collect here, and fixed is a lump sum for the whole
  // engagement rather than a per-cycle amount, so both fall back to the
  // raw rate unprorated.
  const calculatedAmount =
    totalWorkDaysInCycle > 0
      ? Math.round(
          rateType === "daily"
            ? rateAmount * workingDaysFromStart
            : rateType === "weekly"
              ? (rateAmount / 5) * workingDaysFromStart
              : rateType === "monthly"
                ? (rateAmount / totalWorkDaysInCycle) * workingDaysFromStart
                : rateAmount,
        )
      : 0;

  const dateRangeLabel = cycle
    ? `${format(
        workingDaysFromStart === totalWorkDaysInCycle
          ? cycle.start
          : parseISO(startDate),
        "do MMM",
      )} - ${format(cycle.end, "do MMM yyyy")}`
    : "";

  return (
    <div className="space-y-6">
      <Controller
        name="rate_type"
        control={control}
        render={({ field }) => (
          <Select
            label="Rate Type"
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
        <label className="block text-xs md:text-sm font-semibold text-[#363146] mb-1">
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
            <div className="flex items-center justify-between border-b border-[#EBEBEF]">
              {AMOUNT_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => field.onChange(tab.value)}
                  className={`pb-2 text-sm text-[#363146] font-semibold border-b-3 -mb-px transition-colors cursor-pointer ${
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

        {amountType === "custom" ? (
          <div className="mt-3">
            <Controller
              name="custom_payment_amount"
              control={control}
              render={({ field }) => (
                <Input
                  placeholder="0.00"
                  amount
                  required
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  errorMessage={errors.custom_payment_amount?.message}
                />
              )}
            />
          </div>
        ) : (
          <>
            <p className="text-xs text-[#8B83A4] mt-3 mb-2">
              {amountType === "full"
                ? "Full pay rate is paid for the current payment cycle"
                : "First payment is calculated from contractor's start date to payment cycle end date"}
            </p>
            {cycle && (
              <AmountCard
                label={
                  amountType === "full"
                    ? `${totalWorkDaysInCycle} Working Days`
                    : `${workingDaysFromStart} Working Days`
                }
                amount={`${payRateCurrency || "CAD"} ${(amountType === "full"
                  ? rateAmount
                  : calculatedAmount
                ).toLocaleString()}`}
                dateRange={dateRangeLabel}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentStep;
