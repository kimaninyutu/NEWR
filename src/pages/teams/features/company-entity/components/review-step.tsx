import { useFormContext } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  EMPLOYMENT_TYPES,
  WORK_TYPES,
  PAY_FREQUENCIES,
  LEAVE_DAY_OPTIONS,
  PROBATION_OPTIONS,
  CURRENCIES,
} from "@/utils/lib/form-validation/employee-company-validation";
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
  <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">
    {title}
  </h3>
);

const resolveLabel = (
  options: { label: string; value: string }[],
  value?: string,
) => options.find((o) => o.value === value)?.label ?? value ?? "Nil";

const ReviewStep = () => {
  const { watch } = useFormContext<EmployeeCompanyFullType>();
  const data = watch();

  const countryName =
    Country.getCountryByCode(data.country ?? "")?.name ?? data.country;
  const stateName =
    State.getStateByCodeAndCountry(
      data.state ?? "",
      data.country ?? "",
    )?.name ?? data.state;

  const empType = resolveLabel(EMPLOYMENT_TYPES, data.employment_type);
  const workType = resolveLabel(WORK_TYPES, data.work_type);
  const payFreq = resolveLabel(PAY_FREQUENCIES, data.pay_frequency);
  const currency = resolveLabel(CURRENCIES, data.salary_currency);
  const sickLeave = resolveLabel(LEAVE_DAY_OPTIONS, data.sick_leave);
  const annualLeave = resolveLabel(LEAVE_DAY_OPTIONS, data.annual_leave);
  const personalLeave = resolveLabel(LEAVE_DAY_OPTIONS, data.personal_leave);
  const terminationNotice = resolveLabel(
    LEAVE_DAY_OPTIONS,
    data.termination_notice,
  );
  const paternityLeave = resolveLabel(LEAVE_DAY_OPTIONS, data.paternity_leave);
  const parentalLeave = resolveLabel(LEAVE_DAY_OPTIONS, data.parental_leave);
  const probation = resolveLabel(PROBATION_OPTIONS, data.probation_period);

  const tools = data.tools_and_devices?.map((t) => t.name).filter(Boolean).join(", ");
  const healthcarePlan = data.healthcare?.map((h) => h.name).filter(Boolean).join(", ");
  const pensionPlan = data.pension?.map((p) => p.name).filter(Boolean).join(", ");
  const fixedAllowances = data.fixed_allowances
    ?.map((a) => a.name)
    .filter(Boolean)
    .join(", ");
  const additionalAllowances = data.additional_allowances
    ?.map((a) => a.name)
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-8">
      {/* Personal Information */}
      <div>
        <SectionTitle title="Personal Information" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Full Name" value={data.full_name} />
          <ReviewField label="Email Address" value={data.email} />
          <ReviewField label="Phone" value={data.phone} />
          <ReviewField label="Country" value={countryName} />
          <ReviewField label="City" value={stateName} />
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

      {/* Employment Details */}
      <div>
        <SectionTitle title="Employment Details" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Job Title" value={data.job_title} />
          <ReviewField label="Department" value={data.department} />
          <ReviewField label="Manager" value={data.manager} />
          <ReviewField label="Employment Type" value={empType} />
          <ReviewField label="Employee ID" value={data.employee_id} />
          <ReviewField label="Work Type" value={workType} />
          <ReviewField label="Start Date" value={data.start_date} />
          <ReviewField
            label="Working Hours"
            value={
              data.working_hours_per_week
                ? `${data.working_hours_per_week} hours per week`
                : undefined
            }
          />
          <ReviewField label="Work Days" value={data.working_days} />
          <ReviewField label="Daily Start Time" value={data.daily_start_time} />
          <ReviewField label="Daily End Time" value={data.daily_end_time} />
        </div>
      </div>

      <hr className="border-[#DFDFEA]" />

      {/* Compensation Details */}
      <div>
        <SectionTitle title="Compensation Details" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField
            label="Annual Salary"
            value={
              data.annual_salary
                ? `${currency.split(" ")[0]} ${data.annual_salary}`
                : undefined
            }
          />
          <ReviewField label="Pay Frequency" value={payFreq} />
          <ReviewField
            label="Sign Up Bonus"
            value={
              data.sign_up_bonus_enabled
                ? data.sign_up_bonus_amount
                : "Nil"
            }
          />
          <ReviewField label="Fixed Allowance" value={fixedAllowances} />
          <ReviewField label="Additional Allowance" value={additionalAllowances} />
          <ReviewField label="Annual Leave" value={annualLeave} />
          <ReviewField label="Sick Leave" value={sickLeave} />
          <ReviewField label="Personal Leave" value={personalLeave} />
          <ReviewField label="Paternity Leave" value={paternityLeave} />
          <ReviewField label="Parental Leave" value={parentalLeave} />
          <ReviewField label="Termination Notice" value={terminationNotice} />
          <ReviewField label="Tools and Devices" value={tools} />
          <ReviewField label="Healthcare Plan" value={healthcarePlan} />
          <ReviewField label="Pension Pool" value={pensionPlan} />
          <ReviewField label="Probation Period" value={probation} />
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
