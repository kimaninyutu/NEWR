import { Country } from "country-state-city";
import { format, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { humanizeKey } from "@/utils/utils";
import Button from "@/components/shared/form/button";
import { useHiringMetadata } from "../../teams/hooks/hiring-form-context";
import { getContractorRatePeriod } from "../../teams/common/hire-display";

const ReviewField = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div>
    <p className="text-xs text-[#8B83A4]">{label}</p>
    <p className="text-sm font-medium text-[#1D1A27] mt-1">
      {value || "-------"}
    </p>
  </div>
);

const SectionTitle = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">{title}</h3>
);

const formatDate = (value?: string | null) =>
  value ? format(parseISO(value), "dd/MM/yyyy") : undefined;

const getWorkingHours = (hire: Hire) =>
  hire.working_hours_per_week
    ? `${hire.working_hours_per_week} hours/week`
    : undefined;

const getWorkDays = (hire: Hire) =>
  hire.working_days.length
    ? hire.working_days.map(humanizeKey).join(", ")
    : undefined;

const getFirstPayment = (hire: Hire) => {
  const terms = hire.compensation?.payment_terms;
  if (!terms?.first_payment_type) return undefined;
  if (terms.first_payment_type === "custom") {
    return terms.first_payment_amount
      ? `${hire.compensation?.currency} ${terms.first_payment_amount}`
      : undefined;
  }
  return humanizeKey(terms.first_payment_type);
};

export const AddInviteStep = ({
  hire,
  onComplete,
  isSubmitting,
  disabledReason,
}: {
  hire: Hire;
  onComplete: () => void;
  isSubmitting?: boolean;
  disabledReason?: string | null;
}) => {
  const metadata = useHiringMetadata();
  const labelFor = (
    options: { key: string; label: string }[],
    value?: string | null,
  ) => options.find((option) => option.key === value)?.label ?? value;
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EBEBEF] rounded p-6 space-y-8">
        <div>
          <SectionTitle title="Personal Information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
            <ReviewField label="Full Name" value={hire.full_name} />
            <ReviewField label="Email Address" value={hire.email} />
            <ReviewField label="Phone" value={hire.phone} />
            <ReviewField
              label="Country"
              value={Country.getCountryByCode(hire.country ?? "")?.name}
            />
            <ReviewField label="City" value={hire.city} />
          </div>
        </div>

        <hr className="border-[#EEEEF4]" />

        <div>
          <SectionTitle title="Contact Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
            <ReviewField label="Job Title" value={hire.job_title} />
            <ReviewField label="Department" value={hire.department} />
            <ReviewField label="Manager" value={hire.manager_name} />
            <ReviewField
              label="Employment Type"
              value={labelFor(metadata.employment_types, hire.employment_type)}
            />
            <ReviewField label="Employee ID" value={hire.employee_id} />
            <ReviewField
              label="Work Type"
              value={labelFor(metadata.work_types, hire.work_type)}
            />
            <ReviewField
              label="Start Date"
              value={formatDate(hire.start_date)}
            />
            <ReviewField label="End Date" value={formatDate(hire.end_date)} />
            <ReviewField label="Working Hours" value={getWorkingHours(hire)} />
            <ReviewField label="Work Days" value={getWorkDays(hire)} />
            <ReviewField
              label="Daily Start Time"
              value={hire.daily_start_time}
            />
            <ReviewField label="Daily End Time" value={hire.daily_end_time} />
          </div>
        </div>

        <hr className="border-[#EEEEF4]" />

        <div>
          <SectionTitle title="Payment Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
            <ReviewField
              label="Contract Type"
              value={
                hire.worker_type === "contractor"
                  ? labelFor(
                      metadata.contract_types,
                      hire.compensation?.contract_type,
                    )
                  : labelFor(
                      metadata.compensation_types,
                      hire.compensation?.type,
                    )
              }
            />
            <ReviewField
              label={
                hire.worker_type === "contractor"
                  ? `Pay Rate per ${getContractorRatePeriod(hire.compensation?.contract_type, hire.compensation?.pay_frequency)}`
                  : "Pay Rate"
              }
              value={
                hire.compensation
                  ? `${hire.compensation.currency} ${hire.compensation.amount}`
                  : undefined
              }
            />
            {hire.compensation?.contract_type !== "pay_as_you_go" && (
              <ReviewField
                label="Pay Frequency"
                value={labelFor(
                  metadata.pay_frequencies,
                  hire.compensation?.pay_frequency,
                )}
              />
            )}
            <ReviewField
              label="Payment Due"
              value={
                hire.compensation?.payment_terms?.payment_due_days != null
                  ? `${hire.compensation.payment_terms.payment_due_days} days`
                  : undefined
              }
            />
            <ReviewField
              label="First Payment Date"
              value={formatDate(
                hire.compensation?.payment_terms?.first_payment_date,
              )}
            />
            <ReviewField label="First Payment" value={getFirstPayment(hire)} />
          </div>
        </div>
      </div>

      {disabledReason ? (
        <p className="text-sm text-[#8B83A4] text-center bg-white border border-[#EEEEF4] rounded p-4">
          {disabledReason}
        </p>
      ) : (
        <Button onClick={onComplete} disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Sending Invitation..." : "Complete and Invite"}
        </Button>
      )}
    </div>
  );
};
