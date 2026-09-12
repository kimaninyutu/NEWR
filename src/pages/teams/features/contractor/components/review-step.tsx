import { useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  RATE_TYPES,
  CURRENCIES,
  PAYMENT_DUE_OPTIONS,
  PAY_FREQUENCIES,
} from "@/utils/lib/form-validation/contractor-validation";
import { Country, State } from "country-state-city";

const ReviewField = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div>
    <p className="body-xs text-(--color-text-caption)">{label}</p>
    <p className="body-sm font-medium text-(--color-text-body) mt-0.5">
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

const ReviewStep = () => {
  const { watch } = useFormContext<ContractorFullType>();
  const data = watch();

  const countryName =
    Country.getCountryByCode(data.country ?? "")?.name ?? data.country;
  const stateName =
    State.getStateByCodeAndCountry(
      data.state ?? "",
      data.country ?? "",
    )?.name ?? data.state;

  const rateType = resolveLabel(RATE_TYPES, data.rate_type);
  const payFreq = resolveLabel(PAY_FREQUENCIES, data.pay_frequency);
  const paymentDue = resolveLabel(PAYMENT_DUE_OPTIONS, data.payment_due);
  const currency = resolveLabel(CURRENCIES, data.pay_rate_currency).split(
    " ",
  )[0];

  const firstPaymentAmount =
    data.first_payment_amount_type === "custom"
      ? data.custom_payment_amount
      : undefined;

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <SectionTitle title="Personal Information" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Full Name" value={data.full_name} />
          <ReviewField label="Email Address" value={data.email} />
          <ReviewField label="Phone" value={data.phone} />
          <ReviewField label="Country" value={countryName} />
          <ReviewField label="State/Province" value={stateName} />
          <ReviewField label="City" value={data.city} />
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

      <div>
        <SectionTitle title="Contract Details" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Job Title" value={data.job_title} />
          <ReviewField label="Job Description" value={data.job_description} />
          <ReviewField label="Start Date" value={data.start_date} />
          <ReviewField label="End Date" value={data.end_date} />
        </div>
      </div>

      <hr className="border-[#DFDFEA]" />

      <div>
        <SectionTitle title="Payment Details" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Rate Type" value={rateType} />
          <ReviewField
            label="Pay Rate"
            value={data.pay_rate ? `${currency} ${data.pay_rate}` : undefined}
          />
          <ReviewField label="Pay Frequency" value={payFreq} />
          <ReviewField label="Payment Due" value={paymentDue} />
          <ReviewField label="First Payment Date" value={data.first_payment_date} />
          <ReviewField
            label="First Payment"
            value={
              firstPaymentAmount
                ? `${currency} ${firstPaymentAmount}`
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
