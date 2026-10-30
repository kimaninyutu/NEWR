import { useFormContext } from "react-hook-form";
import { Country, State } from "country-state-city";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { type EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";

function ReviewField({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div>
      <dt className="mb-1 text-[10px] font-normal text-[#8B83A4]">{label}</dt>
      <dd className="text-xs leading-normal whitespace-pre-line text-[#363146] [overflow-wrap:anywhere]">
        {value || "—"}
      </dd>
    </div>
  );
}

const resolveLabel = (
  options: { label: string; value: string }[],
  value?: string,
) => options.find((option) => option.value === value)?.label ?? value;

function displayDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function displayTime(value?: string) {
  if (!value || !/^\d{2}:\d{2}/.test(value)) return value;
  const hour = Number(value.slice(0, 2));
  return `${String(hour % 12 || 12).padStart(2, "0")}:${value.slice(3, 5)} ${hour >= 12 ? "PM" : "AM"}`;
}

function displayWorkingDays(
  values: string[] = [],
  options: { value: string; label: string }[],
) {
  const days = options.filter((day) => values.includes(day.value));
  if (!days.length) return undefined;
  const positions = days.map((day) => options.indexOf(day));
  const consecutive = positions.every(
    (position, index) => index === 0 || position === positions[index - 1] + 1,
  );
  return consecutive && days.length > 2
    ? `${days[0].label} - ${days[days.length - 1].label}`
    : days.map((day) => day.label).join(", ");
}

const days = (value?: string) => (value ? `${value} Days` : undefined);

const ReviewStep = () => {
  const metadata = useHiringMetadata();
  const { watch } = useFormContext<EmployeeCompanyFullType>();
  const data = watch();
  const country =
    Country.getCountryByCode(data.country ?? "")?.name ?? data.country;
  const state =
    State.getStateByCodeAndCountry(data.state ?? "", data.country ?? "")
      ?.name ?? data.state;
  const compensationType = resolveLabel(
    selectOptions(metadata.compensation_types),
    data.compensation_type,
  );
  const money = (value?: string) => {
    if (!value) return undefined;
    const number = Number(value.replace(/,/g, ""));
    return Number.isFinite(number)
      ? `${data.salary_currency} ${new Intl.NumberFormat("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(number)}`
      : `${data.salary_currency} ${value}`;
  };
  const allowanceNames = (
    values: EmployeeCompanyFullType["fixed_allowances"],
  ) =>
    values
      ?.map((item) => item.name)
      .filter(Boolean)
      .join(", ") || "None added";

  return (
    <div className="text-[#363146]">
      <section aria-labelledby="review-personal-title">
        <h2 id="review-personal-title" className="mb-5 text-xs font-medium">
          Personal Information
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 min-[480px]:grid-cols-3 min-[480px]:gap-x-6">
          <ReviewField label="Full Name" value={data.full_name} />
          <ReviewField label="Email Address" value={data.email} />
          <ReviewField
            label="Phone"
            value={
              parsePhoneNumberFromString(
                data.phone ?? "",
              )?.formatInternational() ?? data.phone
            }
          />
          <ReviewField label="Nationality" value={data.nationality} />
          <ReviewField label="Country of Employment" value={country} />
          <ReviewField label="State/Province" value={state} />
        </dl>
      </section>

      <section
        aria-labelledby="review-employment-title"
        className="mt-5 border-t border-[#EEEEF4] pt-5"
      >
        <h2 id="review-employment-title" className="mb-5 text-xs font-medium">
          Employment Details
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 min-[480px]:grid-cols-3 min-[480px]:gap-x-6">
          <ReviewField label="Job Title" value={data.job_title} />
          <ReviewField label="Department" value={data.department} />
          <ReviewField label="Manager" value={data.manager} />
          <ReviewField
            label="Employment Type"
            value={resolveLabel(
              selectOptions(metadata.employment_types),
              data.employment_type,
            )}
          />
          <ReviewField label="Employee ID" value={data.employee_id} />
          <ReviewField
            label="Work Type"
            value={resolveLabel(
              selectOptions(metadata.work_types),
              data.work_type,
            )}
          />
          <ReviewField
            label="Start Date"
            value={displayDate(data.start_date)}
          />
          <ReviewField
            label="Working Hours Per Week"
            value={
              data.working_hours_per_week
                ? `${data.working_hours_per_week} hours`
                : undefined
            }
          />
          <ReviewField
            label="Working Days"
            value={displayWorkingDays(
              data.working_days,
              selectOptions(metadata.weekdays),
            )}
          />
          <ReviewField
            label="Daily Start Time"
            value={displayTime(data.daily_start_time)}
          />
          <ReviewField
            label="Daily End Time"
            value={displayTime(data.daily_end_time)}
          />
          <ReviewField label="Job Description" value={data.job_description} />
        </dl>
      </section>

      <section
        aria-labelledby="review-compensation-title"
        className="mt-5 border-t border-[#EEEEF4] pt-5"
      >
        <h2 id="review-compensation-title" className="mb-5 text-xs font-medium">
          Compensation Details
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 min-[480px]:grid-cols-3 min-[480px]:gap-x-6">
          <ReviewField label="Compensation Type" value={compensationType} />
          <ReviewField
            label={
              data.compensation_type === "hourly"
                ? "Hourly Rate"
                : "Annual Salary"
            }
            value={money(data.annual_salary)}
          />
          <ReviewField
            label="Sign Up Bonus"
            value={
              data.sign_up_bonus_enabled
                ? money(data.sign_up_bonus_amount)
                : "None added"
            }
          />
          <ReviewField
            label="Fixed Allowance"
            value={allowanceNames(data.fixed_allowances)}
          />
          <ReviewField
            label="Additional Allowance"
            value={allowanceNames(data.additional_allowances)}
          />
          <ReviewField
            label="Annual Leave (Vacation)"
            value={days(data.annual_leave)}
          />
          <ReviewField label="Sick Leave" value={days(data.sick_leave)} />
          <ReviewField
            label="Personal Leave"
            value={days(data.personal_leave)}
          />
          <ReviewField
            label="Maternity Leave"
            value={days(data.maternity_leave)}
          />
          <ReviewField
            label="Paternity Leave"
            value={days(data.paternity_leave)}
          />
          <ReviewField
            label="Parental Leave"
            value={days(data.parental_leave)}
          />
          <ReviewField
            label="Termination Notice"
            value={days(data.termination_notice)}
          />
          <ReviewField
            label="Probation Period"
            value={days(data.probation_period)}
          />
          <ReviewField
            label="Deductions and Contributions"
            value={
              data.deductions?.map((item) => item.description).join(", ") ||
              "None added"
            }
          />
          <ReviewField
            label="Dental Benefit Access"
            value={
              data.dental_benefit_code
                ? `Code ${data.dental_benefit_code}`
                : undefined
            }
          />
          {/* <ReviewField
            label="Tools and Devices"
            value={
              data.devices?.map((item) => item.name).join(", ") || "None added"
            }
          /> */}
        </dl>
      </section>
    </div>
  );
};

export default ReviewStep;
