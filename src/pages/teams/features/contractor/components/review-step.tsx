import { useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  WORKING_DAY_OPTIONS,
  type ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import { Country, State } from "country-state-city";
import { format, parseISO, isValid } from "date-fns";
import { getPaymentSummary, getPayRatePeriodLabel } from "./payment-summary";
import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";

const displayDate = (value?: string) =>
  value && isValid(parseISO(value))
    ? format(parseISO(value), "do MMM yyyy")
    : undefined;
const displayTime = (value?: string) =>
  value && isValid(parseISO(`2000-01-01T${value}`))
    ? format(parseISO(`2000-01-01T${value}`), "hh:mm a")
    : undefined;

const ReviewField = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div className="min-w-0">
    <p className="body-xs text-(--color-text-caption)">{label}</p>
    <p className="body-sm font-medium text-(--color-text-body) mt-0.5 wrap-anywhere">
      {value || "Nil"}
    </p>
  </div>
);

const SectionTitle = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">{title}</h3>
);

const resolveLabel = (
  options: { label: string; value: string }[],
  value?: string,
) => options.find((o) => o.value === value)?.label ?? value ?? "Nil";

const ReviewStep = ({ contractorType }: { contractorType: ContractorType }) => {
  const metadata = useHiringMetadata();
  const { watch } = useFormContext<ContractorFullType>();
  const data = watch();

  const countryName =
    Country.getCountryByCode(data.country ?? "")?.name ?? data.country;
  const stateName =
    State.getStateByCodeAndCountry(data.state ?? "", data.country ?? "")
      ?.name ?? data.state;

  const rateType = resolveLabel(
    selectOptions(metadata.contract_types),
    data.payment_contract_type === "fixed"
      ? "fixed_rate"
      : data.payment_contract_type,
  );
  const payFreq = resolveLabel(
    selectOptions(metadata.pay_frequencies),
    data.pay_frequency,
  );
  const invoiceCycle = resolveLabel(
    selectOptions(metadata.invoice_cycles),
    data.invoice_cycle,
  );
  const paymentDue =
    Number(data.payment_due) === 0
      ? "Same Day"
      : `${data.payment_due} days later`;
  const currency = data.pay_rate_currency;

  const summary = getPaymentSummary(data);
  const payRatePeriod = getPayRatePeriodLabel(data);

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <SectionTitle title="Personal Information" />
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Full Name" value={data.full_name} />
          {contractorType === "business" && (
            <ReviewField label="Business Name" value={data.business_name} />
          )}
          <ReviewField label="Email Address" value={data.email} />
          <ReviewField label="Phone" value={data.phone} />
          {contractorType === "individual" && (
            <>
              <ReviewField
                label="Nationality"
                value={
                  Country.getCountryByCode(data.nationality ?? "")?.name ??
                  data.nationality
                }
              />
              <ReviewField label="Country" value={countryName} />
              <ReviewField label="State/Province" value={stateName} />
            </>
          )}
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

      <div>
        <SectionTitle title="Contract Details" />
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Job Title" value={data.job_title} />
          <ReviewField label="Department" value={data.department} />
          <ReviewField label="Manager" value={data.manager_name} />
          <ReviewField label="Scope of Work" value={data.job_description} />
          <ReviewField
            label="Start Date"
            value={displayDate(data.start_date)}
          />
          {data.engagement_type === "fixed_term" && (
            <ReviewField label="End Date" value={displayDate(data.end_date)} />
          )}
          {(data.engagement_type === "project_based" ||
            data.engagement_type === "ongoing") && (
            <>
              <ReviewField
                label="Project Name or Deliverable"
                value={data.project_name}
              />
              <ReviewField
                label="Expected Completion Date"
                value={displayDate(data.expected_completion_date)}
              />
            </>
          )}
          <ReviewField
            label="Working Hours Per Week"
            value={
              data.working_hours_per_week
                ? `${data.working_hours_per_week} hours per week`
                : undefined
            }
          />
          <ReviewField
            label="Work Days"
            value={resolveLabel(WORKING_DAY_OPTIONS, data.working_days)}
          />
          <ReviewField
            label="Daily Start Time"
            value={displayTime(data.daily_start_time)}
          />
          <ReviewField
            label="Daily End Time"
            value={displayTime(data.daily_end_time)}
          />
          <ReviewField label="Contract Type" value={rateType} />
          <ReviewField label="Pay Frequency" value={payFreq} />
        </div>
      </div>

      <hr className="border-[#DFDFEA]" />

      <div>
        <SectionTitle title="Payment Details" />
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField
            label={`Pay Rate per ${payRatePeriod}`}
            value={data.pay_rate ? `${currency} ${data.pay_rate}` : undefined}
          />
          <ReviewField label="Payment Due" value={paymentDue} />
          {data.payment_contract_type === "pay_as_you_go" ? (
            <ReviewField label="Invoice Cycle" value={invoiceCycle} />
          ) : (
            <>
          <ReviewField
            label="First Payment Date"
            value={displayDate(data.first_payment_date)}
          />
          <ReviewField
            label="Recorded Cycle"
            value={
              summary.cycle
                ? `${format(summary.cycle.start, "d MMM yyyy")} – ${format(summary.cycle.end, "d MMM yyyy")}`
                : undefined
            }
          />
          <ReviewField
            label="Working Days"
            value={`${summary.workingDays} Working Days`}
          />
          <ReviewField
            label="First Payment Amount"
            value={
              summary.requiresHours &&
              data.first_payment_amount_type === "calculated"
                ? "Working hours and days needed"
                : summary.currencyAmount
            }
          />
          <ReviewField
            label="First Payment Method"
            value={
              data.first_payment_amount_type === "custom"
                ? "Custom Amount"
                : data.first_payment_amount_type === "full"
                  ? "Full Amount"
                  : "Calculated Amount"
            }
          />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
