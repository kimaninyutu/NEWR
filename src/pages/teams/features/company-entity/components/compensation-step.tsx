import { useEffect, useState, type ReactNode } from "react";
import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import { Country } from "country-state-city";
import {
  CURRENCIES,
  PAY_FREQUENCIES,
  type EmployeeCompanyFullType,
} from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { SectionHeaderBtn } from "@/pages/teams/common/section-header-btn";
import { EmptyPlaceholder } from "@/pages/teams/common/empty-placeholder";
import {
  AllowanceDialog,
  CompensationDialog,
  DeductionDialog,
  DeviceDialog,
} from "./compensation-dialogs";

function SavedEntry({
  children,
  label,
  onRemove,
}: {
  children: ReactNode;
  label: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded border border-[#DFDFEA] px-3 py-3 text-sm text-[#514A68]">
      <div className="min-w-0 space-y-1 break-words">{children}</div>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        className="shrink-0 p-1 text-[#F04C4C] hover:bg-red-50"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
        </svg>
      </button>
    </div>
  );
}

const leaveFields = [
  ["sick_leave", "Sick Leave", "5 Days"],
  ["annual_leave", "Annual Leave (Vacation)", "20 Days"],
  ["personal_leave", "Personal Leave", "10 Days"],
  ["termination_notice", "Termination Notice", "5 Days"],
  ["maternity_paternity_leave", "Maternity/Paternity Leave", "10 Days"],
  ["parental_leave", "Parental Leave", "5 Days"],
] as const;

const CompensationStep = () => {
  const {
    register,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, dirtyFields },
  } = useFormContext<EmployeeCompanyFullType>();
  const [dialog, setDialog] = useState<
    "allowance" | "deduction" | "device" | "dental" | null
  >(null);
  const closeDialog = () => setDialog(null);
  const signUpBonusEnabled = watch("sign_up_bonus_enabled");
  const country = watch("country");
  const currency = watch("salary_currency") || "CAD";
  const compensationType = watch("compensation_type");
  const {
    fields: additionalAllowances,
    append: appendAdditional,
    remove: removeAdditional,
  } = useFieldArray({ control, name: "additional_allowances" });
  const { fields: fixedAllowances, remove: removeFixed } = useFieldArray({
    control,
    name: "fixed_allowances",
  });
  const {
    fields: deductions,
    append: appendDeduction,
    remove: removeDeduction,
  } = useFieldArray({ control, name: "deductions" });
  const {
    fields: devices,
    append: appendDevice,
    remove: removeDevice,
  } = useFieldArray({ control, name: "devices" });
  const money = (amount: string, selectedCurrency = currency) => {
    const value = Number(amount.replace(/,/g, ""));
    if (!Number.isFinite(value)) return amount;
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: selectedCurrency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 4,
    }).format(value);
  };
  const displayDate = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value.slice(5, 7)}/${value.slice(8, 10)}/${value.slice(0, 4)}`
      : value;

  useEffect(() => {
    if (!dirtyFields.country) return;
    const countryCurrency = Country.getCountryByCode(country || "")?.currency;
    const supported = CURRENCIES.some((item) => item.value === countryCurrency);
    setValue("salary_currency", supported ? countryCurrency! : "USD", {
      shouldDirty: true,
    });
  }, [country, dirtyFields.country, setValue]);

  return (
    <div className="space-y-8 text-[#514A68]">
      <fieldset>
        <legend className="mb-4 text-sm font-semibold text-[#363146]">
          Compensation Type
        </legend>
        <div className="space-y-5">
          {[
            { value: "hourly", label: "Hourly" },
            { value: "salary", label: "Salary" },
            { value: "commissions_only", label: "Commissions only" },
          ].map((type) => (
            <label
              key={type.value}
              className="flex w-fit cursor-pointer items-center gap-2 text-sm text-[#363146]"
            >
              <input
                type="radio"
                value={type.value}
                {...register("compensation_type")}
                className="h-4 w-4 appearance-none rounded-full border border-[#A8B4FF] bg-white checked:border-4 checked:border-[#3C329D] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3C329D]"
              />
              {type.label}
            </label>
          ))}
        </div>
      </fieldset>

      {(compensationType || errors.annual_salary) && (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="annual_salary"
              className="mb-2 block text-sm font-semibold text-[#363146]"
            >
              Annual Salary<span className="text-[#F04C4C]">*</span>
            </label>
            <div className="flex gap-2">
              <Controller
                name="salary_currency"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    aria-label="Salary currency"
                    className="rounded border border-[#DFDFEA] bg-white px-2 text-sm"
                  >
                    {CURRENCIES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.value}
                      </option>
                    ))}
                  </select>
                )}
              />
              <Input
                placeholder="120,000"
                {...register("annual_salary")}
                errorMessage={errors.annual_salary?.message}
              />
            </div>
          </div>
          <Controller
            name="pay_frequency"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Pay Frequency"
                options={PAY_FREQUENCIES}
                errorMessage={errors.pay_frequency?.message}
              />
            )}
          />
        </div>
      )}

      <section>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#363146]">
              Add Sign up Bonus
            </h3>
            <p className="mt-1 text-xs text-[#514A68]">
              One time payment to the employee as part of their first payroll
            </p>
          </div>
          <Controller
            name="sign_up_bonus_enabled"
            control={control}
            render={({ field }) => (
              <button
                type="button"
                role="switch"
                aria-label="Add Sign up Bonus"
                aria-checked={!!field.value}
                onClick={() => field.onChange(!field.value)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${field.value ? "bg-[#3C329D]" : "bg-[#DFDFEA]"}`}
              >
                <span
                  className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform ${field.value ? "translate-x-5" : ""}`}
                />
              </button>
            )}
          />
        </div>
        {signUpBonusEnabled && (
          <div className="mt-3">
            <Controller
              name="sign_up_bonus_amount"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="$20,000"
                  amount
                  optional
                  errorMessage={errors.sign_up_bonus_amount?.message}
                />
              )}
            />
          </div>
        )}
      </section>

      <section>
        <SectionHeaderBtn
          title="Additional Allowance"
          subtitle="An additional allowance is a payment given to an employee"
          addLabel="Add Allowance"
          onAdd={() => {
            if (additionalAllowances.length + fixedAllowances.length >= 20) {
              setError("additional_allowances", {
                type: "maxLength",
                message: "You can add up to 20 allowances in total",
              });
              return;
            }
            setDialog("allowance");
          }}
        />
        <div className="mt-3 space-y-2">
          {!additionalAllowances.length && !fixedAllowances.length && (
            <EmptyPlaceholder message="No Additional allowance added yet" />
          )}
          {fixedAllowances.map((item, index) => (
            <SavedEntry
              key={item.id}
              label={item.name}
              onRemove={() => removeFixed(index)}
            >
              <p>
                {item.name} | <strong>{money(item.amount)}</strong>
              </p>
            </SavedEntry>
          ))}
          {additionalAllowances.map((item, index) => (
            <SavedEntry
              key={item.id}
              label={item.name}
              onRemove={() => removeAdditional(index)}
            >
              <p>
                {item.name}
                {item.effective_on
                  ? ` | Effective ${displayDate(item.effective_on)}`
                  : ""}{" "}
                |{" "}
                <strong>{money(item.amount, item.currency || currency)}</strong>
              </p>
            </SavedEntry>
          ))}
        </div>
        {(errors.fixed_allowances?.message ||
          errors.additional_allowances?.message) && (
          <p className="mt-2 text-xs text-red-500">
            {errors.fixed_allowances?.message ||
              errors.additional_allowances?.message}
          </p>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-[#363146]">Time Off</h3>
        <p className="mb-4 mt-1 text-xs text-[#514A68]">
          Select Time Off Policy
        </p>
        <div className="grid grid-cols-2 gap-4">
          {leaveFields.map(([name, label, placeholder]) => (
            <Input
              key={name}
              label={label}
              type="number"
              min="0"
              max={name === "termination_notice" ? 3650 : 365}
              step="1"
              placeholder={placeholder}
              optional
              {...register(name, {
                onChange: () =>
                  setValue("time_off_policy", "specific", {
                    shouldDirty: true,
                  }),
              })}
              errorMessage={errors[name]?.message}
            />
          ))}
        </div>
        <div className="mt-4">
          <Controller
            name="probation_period"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                value={field.value ?? ""}
                label="Probation Period"
                optional
                options={Array.from(
                  new Set([
                    "0",
                    "30",
                    "60",
                    "90",
                    "180",
                    "365",
                    ...(field.value ? [field.value] : []),
                  ]),
                ).map((value) => ({ label: `${value} Days`, value }))}
                placeholder="30 Days"
                errorMessage={errors.probation_period?.message}
              />
            )}
          />
        </div>
      </section>

      <section>
        <SectionHeaderBtn
          title="Deductions and Contributions"
          subtitle="These may include health insurance, retirement plans, loan repayments, and more."
          addLabel="Add deductions/contributions"
          onAdd={() => setDialog("deduction")}
        />
        <div className="mt-3 space-y-2">
          {!deductions.length && (
            <EmptyPlaceholder message="No deduction or contribution added yet" />
          )}
          {deductions.map((item, index) => (
            <SavedEntry
              key={item.id}
              label={item.type}
              onRemove={() => removeDeduction(index)}
            >
              <p>
                {item.category} | {item.type}
              </p>
              <p>
                Deduction:{" "}
                {item.employee.calculation === "percentage"
                  ? `${item.employee.amount}%`
                  : money(item.employee.amount)}
                {item.company
                  ? ` | Contribution: ${item.company.calculation === "percentage" ? `${item.company.amount}%` : money(item.company.amount)}`
                  : ""}
              </p>
            </SavedEntry>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#363146]">
            Dental Benefit Access
          </h3>
          <p className="mt-1 text-xs text-[#514A68]">
            Select a T4 code to tell us who has access to any dental benefits
            you offer as of December 31 of each year. Dental benefits can
            include health spending and wellness accounts. Even if they opted
            out, employees and their family members are still considered to have
            access to dental benefits.
          </p>
        </div>
        <Controller
          name="dental_benefit_code"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              value={field.value ?? ""}
              label="T4 dental benefit code"
              optional
              placeholder=" "
              options={[
                { value: "1", label: "1 — No access" },
                { value: "2", label: "2 — Employee only" },
                {
                  value: "3",
                  label: "3 — Employee, spouse and dependent children",
                },
                { value: "4", label: "4 — Employee and spouse" },
                { value: "5", label: "5 — Employee and dependent children" },
              ]}
            />
          )}
        />
        <button
          type="button"
          onClick={() => setDialog("dental")}
          className="text-sm text-[#3C329D] hover:underline"
        >
          What do the codes mean?
        </button>
      </section>

      <section>
        <SectionHeaderBtn
          title="Tools and Devices"
          subtitle="Assign devices"
          addLabel="Add Device"
          onAdd={() => setDialog("device")}
        />
        <div className="mt-3 space-y-2">
          {!devices.length && (
            <EmptyPlaceholder message="No Device assigned yet" />
          )}
          {devices.map((item, index) => (
            <SavedEntry
              key={item.id}
              label={item.name}
              onRemove={() => removeDevice(index)}
            >
              <p>{item.name}</p>
              <p>Serial Number: {item.serial_number}</p>
            </SavedEntry>
          ))}
        </div>
      </section>

      {dialog === "allowance" && (
        <AllowanceDialog
          currency={currency}
          onClose={closeDialog}
          onSave={appendAdditional}
        />
      )}
      {dialog === "deduction" && (
        <DeductionDialog onClose={closeDialog} onSave={appendDeduction} />
      )}
      {dialog === "device" && (
        <DeviceDialog onClose={closeDialog} onSave={appendDevice} />
      )}
      {dialog === "dental" && (
        <CompensationDialog
          title="T4 dental benefit codes"
          onClose={closeDialog}
        >
          <p className="text-sm">
            Choose the code that describes who can access employer-offered
            dental coverage: 1 for no access, 2 for the employee only, 3 for the
            employee, spouse or common-law partner and dependent children, 4 for
            the employee and spouse or common-law partner, or 5 for the employee
            and dependent children.
          </p>
          <a
            className="mt-4 inline-block text-sm text-[#3C329D] hover:underline"
            href="https://www.canada.ca/en/services/benefits/dental/dental-care-plan/reporting-access.html"
            target="_blank"
            rel="noreferrer"
          >
            Read the Canadian Dental Care Plan guidance
          </a>
        </CompensationDialog>
      )}
    </div>
  );
};

export default CompensationStep;
