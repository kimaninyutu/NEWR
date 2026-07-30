import { useMemo } from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isWeekend,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  CONTRACT_TYPES,
  CURRENCIES,
  PAYMENT_DUE_OPTIONS,
  PAY_FREQUENCIES,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { SectionHeaderBtn } from "@/pages/teams/common/section-header-btn";
import { EmptyPlaceholder } from "@/pages/teams/common/emptyPlaceholder";
import { ItemRow } from "@/pages/teams/common/itemRow";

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
    <span className="text-[#1D1A27]">{value}</span>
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
  bi_weekly: "Cycle runs every 2 weeks, Monday - Sunday",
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
    formState: { errors },
  } = useFormContext<ContractorFullType>();

  const startDate = watch("start_date");
  const firstPaymentDate = watch("first_payment_date");
  const payRate = watch("pay_rate");
  const payRateCurrency = watch("pay_rate_currency");
  const paymentDue = watch("payment_due");
  const payFrequency = watch("pay_frequency");
  const amountType = watch("first_payment_amount_type") || "calculated";

  const {
    fields: toolsDevices,
    append: appendTool,
    remove: removeTool,
  } = useFieldArray({ control, name: "tools_and_devices" });

  const cycle = useMemo(() => {
    const ref = new Date(firstPaymentDate || startDate || "");
    if (isNaN(ref.getTime())) return null;

    if (payFrequency === "weekly") {
      return {
        start: startOfWeek(ref, { weekStartsOn: 1 }),
        end: endOfWeek(ref, { weekStartsOn: 1 }),
      };
    }

    if (payFrequency === "bi_weekly") {
      const start = startOfWeek(ref, { weekStartsOn: 1 });
      return { start, end: addDays(start, 13) };
    }

    return { start: startOfMonth(ref), end: endOfMonth(ref) };
  }, [firstPaymentDate, startDate, payFrequency]);

  const workingDaysFromStart = useMemo(() => {
    if (!cycle) return 0;
    const contractStart = new Date(startDate || "");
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

  const calculatedAmount =
    totalWorkDaysInCycle > 0
      ? Math.round((rateAmount / totalWorkDaysInCycle) * workingDaysFromStart)
      : 0;

  const dateRangeLabel = cycle
    ? `${format(
        workingDaysFromStart === totalWorkDaysInCycle
          ? cycle.start
          : new Date(startDate),
        "do MMM",
      )} - ${format(cycle.end, "do MMM yyyy")}`
    : "";

  return (
    <div className="space-y-6">
      <Controller
        name="contract_type"
        control={control}
        render={({ field }) => (
          <Select
            label="Contract Type"
            name="contract_type"
            options={CONTRACT_TYPES}
            placeholder="Hourly"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.contract_type?.message}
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
          <div className="w-18 shrink-0 relative px-2">
            <div className="w-[1px] h-[60%] bg-[#eadfe1] absolute right-0 top-1/2 transform -translate-y-1/2"></div>
            <Controller
              name="pay_rate_currency"
              control={control}
              render={({ field }) => (
                <select
                  value={field.value}
                  onChange={field.onChange}
                  className="w-full py-2.5 text-xs font-semibold text-[#363146] bg-transparent outline-none cursor-pointer"
                >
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
            helperText={CYCLE_HELPER_TEXT[payFrequency] ?? CYCLE_HELPER_TEXT.monthly}
          />
        )}
      />

      <div className="w-full">
        <label className="block text-xs md:text-sm font-semibold text-[#363146] mb-1">
          First Payment Date<span className="text-[#f04c4c]">*</span>
        </label>
        <p className="text-xs text-[#8B83A4] mb-2">
          Determine when contractor get first payment
        </p>
        <Input
          type="date"
          placeholder="DD/MM/YYYY"
          errorMessage={errors.first_payment_date?.message}
          {...register("first_payment_date")}
        />
      </div>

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
                  className={`pb-2 text-xs font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                    amountType === tab.value
                      ? "text-[#3C329D] border-[#3C329D]"
                      : "text-[#8B83A4] border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        />

        {amountType === "custom" ? (
          <div className="mt-3">
            <Input
              placeholder="0.00"
              amount
              optional
              {...register("custom_payment_amount")}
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

      <div>
        <SectionHeaderBtn
          title="Tools and Devices"
          subtitle="Assign devices"
          onAdd={() => appendTool({ name: "" })}
          addLabel="Add Device"
        />
        <div className="mt-3 space-y-2">
          {toolsDevices.length === 0 ? (
            <EmptyPlaceholder message="No Device assigned yet" />
          ) : (
            toolsDevices.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="tools_and_devices"
                onRemove={() => removeTool(index)}
                placeholder="MacBook M1 Pro 2021"
                hasAmount={false}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentStep;
