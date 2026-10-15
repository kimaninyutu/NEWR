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
          <ReviewField label="Compensation Type" value={data.compensation_type?.replace(/_/g, " ")} />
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
          <ReviewField label="Personal Leave" value={data.personal_leave} />
          <ReviewField label="Maternity/Paternity Leave" value={data.maternity_paternity_leave} />
          <ReviewField label="Parental Leave" value={data.parental_leave} />
          <ReviewField label="T4 Dental Benefit Code" value={data.dental_benefit_code} />
          <ReviewField
            label="Termination Notice"
            value={data.termination_notice}
          />
          <ReviewField label="Probation Period" value={data.probation_period} />
        </div>
        {!!data.additional_allowances?.length && <div className="mt-5 space-y-2">
          {data.additional_allowances.map((item, index) => <ReviewField key={index} label={item.name} value={`${item.currency || data.salary_currency} ${item.amount}${item.effective_on ? ` | Effective ${item.effective_on}` : ""}${item.unassign_on ? ` | Unassign ${item.unassign_on}` : ""}`} />)}
        </div>}
        {!!data.deductions?.length && <div className="mt-6 space-y-3">
          <SectionTitle title="Deductions and Contributions" />
          {data.deductions.map((item, index) => <div key={index} className="space-y-2">
            <ReviewField label={`${item.category} | ${item.type}`} value={item.description} />
            <ReviewField label="Employee Deduction" value={`${item.employee.calculation === "percentage" ? `${item.employee.amount}%` : `${data.salary_currency} ${item.employee.amount}`}${item.employee.annual_maximum ? ` | Annual maximum: ${item.employee.annual_maximum}` : ""}`} />
            {item.company && <ReviewField label="Company Contribution" value={`${item.company.calculation === "percentage" ? `${item.company.amount}%` : `${data.salary_currency} ${item.company.amount}`}${item.company.annual_maximum ? ` | Annual maximum: ${item.company.annual_maximum}` : ""}`} />}
          </div>)}
        </div>}
        {!!data.devices?.length && <div className="mt-6 space-y-3">
          <SectionTitle title="Tools and Devices" />
          {data.devices.map((item, index) => <ReviewField key={index} label={item.name} value={`Serial Number: ${item.serial_number}`} />)}
        </div>}
      </div>
    </div>
  );
};

export default ReviewStep;
