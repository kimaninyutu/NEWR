import { Controller, useFormContext, useWatch } from "react-hook-form";
import { format } from "date-fns";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { RevenueIcon } from "@/components/shared/icons";
import { type ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import ChoiceCard from "./choice-card";
import { getPaymentSummary, getPayRatePeriodLabel } from "./payment-summary";
import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";

export default function ContractorPaymentStep() {
  const metadata = useHiringMetadata();
  const availableAmountTabs: {
    label: string;
    value: NonNullable<ContractorFullType["first_payment_amount_type"]>;
  }[] = metadata.first_payment_types.flatMap((option) =>
    option.key === "calculated" ||
    option.key === "full" ||
    option.key === "custom"
      ? [{ label: option.label, value: option.key }]
      : [],
  );
  const fixed = metadata.contract_types.find(
    (option) => option.key === "fixed_rate",
  );
  const payAsYouGo = metadata.contract_types.find(
    (option) => option.key === "pay_as_you_go",
  );
  const {
    control,
    register,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<ContractorFullType>();
  const data = useWatch({ control });
  const summary = getPaymentSummary(data);
  const selected = data.payment_contract_type;
  const amountType = data.first_payment_amount_type ?? "calculated";
  const currency = data.pay_rate_currency ?? "CAD";
  const ratePeriod = getPayRatePeriodLabel(data);
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-3 body-md-semibold text-(--color-text-body)">
          Select contract type
        </legend>
        <div className="grid grid-cols-2 gap-5">
          {fixed && (
            <ChoiceCard
              title={fixed.label}
              description="A set amount paid every pay period for ongoing work"
              icon={<RevenueIcon />}
              selected={selected === "fixed"}
              onSelect={() => {
                setValue("payment_contract_type", "fixed", {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                setValue("rate_type", "monthly");
              }}
            />
          )}
          {payAsYouGo && (
            <ChoiceCard
              title={payAsYouGo.label}
              description="pay based on tasks, hours or days worked"
              icon={
                <svg
                  width="22"
                  height="20"
                  viewBox="0 0 22 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20.7 11.5L18.7005 9.5L16.7 11.5M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C13.3019 1 16.1885 2.77814 17.7545 5.42909M10 5V10L13 12"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="#514A68"
                  />
                </svg>
              }
              selected={selected === "pay_as_you_go"}
              onSelect={() => {
                setValue("payment_contract_type", "pay_as_you_go", {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                setValue("rate_type", "hourly");
                setValue("first_payment_date", "");
              }}
            />
          )}
        </div>
        {errors.payment_contract_type?.message && (
          <p role="alert" className="mt-2 body-xs text-(--color-text-error)">
            {errors.payment_contract_type.message}
          </p>
        )}
      </fieldset>
      {selected && (
        <div className="space-y-5">
          <div>
            <label
              htmlFor="contractor-pay-rate"
              className="mb-1 block body-sm-medium"
            >
              Pay Rate per {ratePeriod}
            </label>
            <p className="mb-3 body-xs text-(--color-text-caption)">
              Enter the amount for one {ratePeriod}.
            </p>
            <div
              className={`relative flex rounded-[3px] border bg-(--color-surface-primary) ${errors.pay_rate ? "border-(--color-text-error)" : "border-(--color-primary)"}`}
            >
              <Controller
                name="pay_rate_currency"
                control={control}
                render={({ field }) => (
                  <select
                    aria-label="Pay rate currency"
                    className="w-15 py-2 rounded-l-[3px] bg-transparent px-2 body-xs text-(--color-text-body)"
                    {...field}
                  >
                    {selectOptions(metadata.currencies).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value}
                      </option>
                    ))}
                  </select>
                )}
              />
              <span className="h-5 w-0.5 bg-[#DFDFEA] absolute left-[12%] top-[25%]" />
              <Controller
                name="pay_rate"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="contractor-pay-rate"
                    amount
                    maxDecimals={4}
                    inputMode="decimal"
                    placeholder={selected === "fixed" ? "10,000" : "50"}
                    containerClassName="min-w-0 flex-1"
                    className="rounded-none border-0 bg-transparent px-3 py-2 text-sm placeholder:text-(--color-text-disabled)"
                  />
                )}
              />
            </div>
            {errors.pay_rate?.message && (
              <p
                role="alert"
                className="mt-1 body-xs text-(--color-text-error)"
              >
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
                options={selectOptions(metadata.pay_frequencies)}
                optional
                {...field}
                errorMessage={errors.pay_frequency?.message}
              />
            )}
          />
          <div className="space-y-5">
            <div>
              <p className="body-sm-medium">Invoice Cycle</p>
              <p className="mb-3 mt-1 body-sm text-(--color-text-caption)">
                Determine when the invoice cycle ends
              </p>
              <Controller
                name="invoice_cycle"
                control={control}
                render={({ field }) => (
                  <Select
                    aria-label="Invoice Cycle"
                    options={selectOptions(metadata.invoice_cycles)}
                    optional
                    value={field.value ?? "last_day_of_month"}
                    name={field.name}
                    onChange={field.onChange}
                    errorMessage={errors.invoice_cycle?.message}
                    helperText={
                      field.value === "last_day_of_month"
                        ? "Cycle runs from 1st - last day of the month"
                        : undefined
                    }
                    labelClassName="mb-1"
                    helperTextClassName="body-xs text-(--color-text-disabled)"
                  />
                )}
              />
            </div>

            <Controller
              name="payment_due"
              control={control}
              render={({ field }) => (
                <Select
                  label="Payment Due"
                  options={Array.from(
                    { length: metadata.max_payment_due_days + 1 },
                    (_, days) => ({
                      value: String(days),
                      label: days === 0 ? "Same Day" : `${days} days later`,
                    }),
                  )}
                  optional
                  {...field}
                  errorMessage={errors.payment_due?.message}
                />
              )}
            />
          </div>

          <div className="space-y-4">
            {selected === "fixed" && (
              <div>
                <p className="mb-1 body-sm-medium">First Payment Date</p>
                <p className="mb-3 body-xs text-(--color-text-caption)">
                  Determine when contractor get first payment
                </p>
                <Input
                  aria-label="First Payment Date"
                  type="date"
                  optional
                  {...register("first_payment_date")}
                  errorMessage={errors.first_payment_date?.message}
                />
              </div>
            )}

            <div className="space-y-3">
              <PaymentInfo
                label="Cycle start date"
                value={
                  summary.cycle
                    ? format(summary.cycle.start, "do, MMM yyyy")
                    : "—"
                }
              />
              <PaymentInfo
                label="Cycle end date"
                value={
                  summary.cycle
                    ? format(summary.cycle.end, "do, MMM yyyy")
                    : "—"
                }
              />
              <PaymentInfo
                label="Payment Due"
                value={
                  Number(data.payment_due) === 0
                    ? "Same Day"
                    : `${data.payment_due} days later`
                }
              />
            </div>
          </div>

          {selected === "fixed" ? (
            <section>
              <h2 className="mb-4 body-sm-medium">First Payment Amount</h2>
              <div
                role="tablist"
                aria-label="First payment amount"
                className="flex border-b border-(--color-primary)"
              >
                {availableAmountTabs.map((tab, index) => (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={amountType === tab.value}
                    className={`flex-1 border-b-2 py-2 body-xs ${amountType === tab.value ? "border-(--color-text-active) text-(--color-text-active)" : "border-transparent"}`}
                    onClick={() =>
                      setValue("first_payment_amount_type", tab.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onKeyDown={(event) => {
                      const next =
                        event.key === "ArrowRight"
                          ? (index + 1) % availableAmountTabs.length
                          : event.key === "ArrowLeft"
                            ? (index + availableAmountTabs.length - 1) %
                              availableAmountTabs.length
                            : event.key === "Home"
                              ? 0
                              : event.key === "End"
                                ? availableAmountTabs.length - 1
                                : -1;
                      if (next < 0) return;
                      event.preventDefault();
                      setValue(
                        "first_payment_amount_type",
                        availableAmountTabs[next].value,
                        { shouldDirty: true, shouldValidate: true },
                      );
                      const tabs =
                        event.currentTarget.parentElement?.querySelectorAll(
                          "button",
                        );
                      tabs?.item(next)?.focus();
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {amountType === "custom" ? (
                <div className="mt-4">
                  <Controller
                    name="custom_payment_amount"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        label={`Custom Amount (${currency})`}
                        placeholder="120,000"
                        amount
                        maxDecimals={4}
                        inputMode="decimal"
                        optional
                        helperText="Set the first payment amount yourself instead of paying the full or calculated amount."
                        errorMessage={errors.custom_payment_amount?.message}
                      />
                    )}
                  />
                </div>
              ) : (
                <>
                  <p className="mb-3 mt-4 body-xs text-(--color-text-caption)">
                    {amountType === "full"
                      ? "The full amount will be paid on first payment."
                      : "First payment is calculated from contractor's start date to Invoice cycle end date"}
                  </p>
                  <PaymentInfo
                    label={`${summary.workingDays} Working Days`}
                    value={`${currency} ${summary.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}
                    caption={summary.dateRange}
                  />
                </>
              )}
            </section>
          ) : (
            <fieldset className="space-y-5">
              {errors.client_can_submit_work?.message && (
                <p role="alert" className="body-xs text-(--color-text-error)">
                  {errors.client_can_submit_work.message}
                </p>
              )}
              <legend className="mb-4 body-sm-medium">
                Who can submit work
              </legend>
              {metadata.work_submitters.some(
                (option) => option.key === "client",
              ) && (
                <Controller
                  name="client_can_submit_work"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between">
                      <span>
                        {
                          metadata.work_submitters.find(
                            (option) => option.key === "client",
                          )?.label
                        }
                      </span>
                      <Toggle
                        label="Client can submit work"
                        checked={field.value ?? true}
                        onChange={(value) => {
                          field.onChange(value);
                          void trigger([
                            "client_can_submit_work",
                            "contractor_can_submit_work",
                          ]);
                        }}
                      />
                    </div>
                  )}
                />
              )}
              {metadata.work_submitters.some(
                (option) => option.key === "contractor",
              ) && (
                <Controller
                  name="contractor_can_submit_work"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between">
                      <span>
                        {
                          metadata.work_submitters.find(
                            (option) => option.key === "contractor",
                          )?.label
                        }
                      </span>
                      <Toggle
                        label="Contractor can submit work"
                        checked={field.value ?? true}
                        onChange={(value) => {
                          field.onChange(value);
                          void trigger([
                            "client_can_submit_work",
                            "contractor_can_submit_work",
                          ]);
                        }}
                      />
                    </div>
                  )}
                />
              )}
            </fieldset>
          )}
        </div>
      )}
    </div>
  );
}

function PaymentInfo({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[3px] border border-(--color-primary) px-3 py-3 body-xs">
      <div className="flex items-center  gap-2 text-(--color-text-caption) [&_svg]:size-4 ">
        <div className="flex items-center">
          <svg
            width="19"
            height="19"
            viewBox="0 0 19 19"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.16634 12.5007V9.16732M9.16634 5.83398H9.17467M17.4997 9.16732C17.4997 13.7697 13.7687 17.5007 9.16634 17.5007C4.56397 17.5007 0.833008 13.7697 0.833008 9.16732C0.833008 4.56494 4.56397 0.833984 9.16634 0.833984C13.7687 0.833984 17.4997 4.56494 17.4997 9.16732Z"
              stroke-width="1.66667"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke="#514A68"
            />
          </svg>
        </div>
        <p className="body-sm text-[#514A68]">{label}</p>
      </div>
      <span className="text-right">
        <span className="block">{value}</span>
        {caption && (
          <span className="mt-1 block text-(--color-text-caption)">
            {caption}
          </span>
        )}
      </span>
    </div>
  );
}
