import { useFormContext } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  EMPLOYMENT_TYPES,
  WORK_TYPES,
  PAY_FREQUENCIES,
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
  <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">{title}</h3>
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
    State.getStateByCodeAndCountry(data.state ?? "", data.country ?? "")
      ?.name ?? data.state;

  const empType = resolveLabel(EMPLOYMENT_TYPES, data.employment_type);
  const workType = resolveLabel(WORK_TYPES, data.work_type);
  const payFreq = resolveLabel(PAY_FREQUENCIES, data.pay_frequency);
  const currency = resolveLabel(CURRENCIES, data.salary_currency);

  const workingDays = data.working_days?.join(", ");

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
      <div>
        <SectionTitle title="Personal Information" />
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Full Name" value={data.full_name} />
          <ReviewField label="Email Address" value={data.email} />
          <ReviewField label="Phone" value={data.phone} />
          <ReviewField label="Country" value={countryName} />
          <ReviewField label="State/Province" value={stateName} />
          {/* <ReviewField label="City" value={data.city} /> */}
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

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
          <ReviewField label="Working Days" value={workingDays} />
          <ReviewField label="Daily Start Time" value={data.daily_start_time} />
          <ReviewField label="Daily End Time" value={data.daily_end_time} />
          <ReviewField label="Job Description" value={data.job_description} />
        </div>
      </div>

      <hr className="border-[#DFDFEA]" />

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
              data.sign_up_bonus_enabled ? data.sign_up_bonus_amount : "Nil"
            }
          />
          <ReviewField label="Fixed Allowance" value={fixedAllowances} />
          <ReviewField
            label="Additional Allowance"
            value={additionalAllowances}
          />
          <ReviewField
            label="Time Off Policy"
            value={
              data.time_off_policy === "minimum_legal"
                ? "Minimum Legal Requirement"
                : data.time_off_policy === "specific"
                  ? "Specific Time Off"
                  : undefined
            }
          />
          <ReviewField label="Sick Leave" value={data.sick_leave} />
          <ReviewField label="Annual Leave" value={data.annual_leave} />
          <ReviewField
            label="Termination Notice"
            value={data.termination_notice}
          />
          <ReviewField label="Probation Period" value={data.probation_period} />
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
