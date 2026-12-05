import { useState, type ReactNode } from "react";
import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import {
  useHiringMetadata,
  useHiringCountry,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import { hireFieldError } from "../../../common/hire-form-errors";
import { type EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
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
  onEdit,
  onRemove,
}: {
  children: ReactNode;
  label: string;
  onEdit?: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded border border-[#DFDFEA] px-3 py-3 text-sm text-[#514A68]">
      <div className="min-w-0 space-y-1 break-words">{children}</div>
      <div className="flex shrink-0 items-center gap-1">
        {onEdit && (
          <button
            type="button"
            aria-label={`Edit ${label}`}
            onClick={onEdit}
            className="p-1 text-[#3C329D] hover:bg-[#EEEEF4]"
          >
            Edit
          </button>
        )}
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
    </div>
  );
}

const leaveFields = [
  ["sick_leave", "Sick Leave", "5 Days"],
  ["annual_leave", "Annual Leave (Vacation)", "20 Days"],
  ["personal_leave", "Personal Leave", "10 Days"],
  ["termination_notice", "Termination Notice", "5 Days"],
  ["maternity_leave", "Maternity Leave", "10 Days"],
  ["paternity_leave", "Paternity Leave", "10 Days"],
  ["parental_leave", "Parental Leave", "5 Days"],
] as const;

const CompensationStep = () => {
  const metadata = useHiringMetadata();
  const configuration = useHiringCountry();
  const {
    register,
    control,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();
  const [dialog, setDialog] = useState<
    "allowance" | "deduction" | "device" | "dental" | null
  >(null);
  const [allowanceEdit, setAllowanceEdit] = useState<{
    group: "fixed" | "additional";
    index: number;
  } | null>(null);
  const [deductionEdit, setDeductionEdit] = useState<number | null>(null);
  const closeDialog = () => {
    setDialog(null);
    setAllowanceEdit(null);
    setDeductionEdit(null);
  };
  const signUpBonusEnabled = watch("sign_up_bonus_enabled");
  const country = watch("country");
  const currency = watch("salary_currency") || "CAD";
  const compensationType = watch("compensation_type");
  const {
    fields: additionalAllowances,
    append: appendAdditional,
    remove: removeAdditional,
  } = useFieldArray({ control, name: "additional_allowances" });
  const {
    fields: fixedAllowances,
    append: appendFixed,
    remove: removeFixed,
  } = useFieldArray({
    control,
    name: "fixed_allowances",
  });
  const {
    fields: deductions,
    append: appendDeduction,
    remove: removeDeduction,
  } = useFieldArray({ control, name: "deductions" });
  const {
    // fields: devices,
    append: appendDevice,
    // remove: removeDevice,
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

  return (
    <div className="space-y-8 text-[#514A68]">
      <fieldset>
        <legend className="mb-4 text-sm font-semibold text-[#363146]">
          Compensation Type
        </legend>
        <div className="space-y-5">
          {selectOptions(metadata.compensation_types).map((type) => (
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
        {errors.compensation_type?.message && (
          <p role="alert" className="mt-2 body-xs text-(--color-text-error)">
            {errors.compensation_type.message}
          </p>
        )}
      </fieldset>

      {(compensationType || errors.annual_salary) && (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="annual_salary"
              className="mb-2 block text-sm font-semibold text-[#363146]"
            >
              {compensationType === "hourly" ? "Hourly Rate" : "Annual Salary"}
              <span className="text-[#F04C4C]">*</span>
            </label>
            <div className="flex gap-2">
              <Controller
                name="salary_currency"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    aria-label="Compensation currency"
                    aria-invalid={!!errors.salary_currency}
                    className="rounded border border-[#DFDFEA] bg-white px-2 text-sm"
                  >
                    {selectOptions(metadata.currencies).map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.value}
                      </option>
                    ))}
                  </select>
                )}
              />
              <Controller
                name="annual_salary"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="annual_salary"
                    amount
                    maxDecimals={4}
                    inputMode="decimal"
                    placeholder="120,000"
                    errorMessage={errors.annual_salary?.message}
                  />
                )}
              />
            </div>
            {errors.salary_currency?.message && (
              <p
                role="alert"
                className="mt-2 body-xs text-(--color-text-error)"
              >
                {errors.salary_currency.message}
              </p>
            )}
          </div>
          <Controller
            name="pay_frequency"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Pay Frequency"
                options={selectOptions(metadata.pay_frequencies)}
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
                  label={`Sign Up Bonus (${currency})`}
                  placeholder="20,000"
                  amount
                  maxDecimals={4}
                  inputMode="decimal"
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
              onEdit={() => {
                setAllowanceEdit({ group: "fixed", index });
                setDialog("allowance");
              }}
              onRemove={() => removeFixed(index)}
            >
              <p>
                {item.name} | <strong>{money(item.amount)}</strong>
              </p>
              {hireFieldError(errors.fixed_allowances?.[index]) && (
                <p role="alert" className="body-xs text-(--color-text-error)">
                  {hireFieldError(errors.fixed_allowances?.[index])}
                </p>
              )}
            </SavedEntry>
          ))}
          {additionalAllowances.map((item, index) => (
            <SavedEntry
              key={item.id}
              label={item.name}
              onEdit={() => {
                setAllowanceEdit({ group: "additional", index });
                setDialog("allowance");
              }}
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
              {hireFieldError(errors.additional_allowances?.[index]) && (
                <p role="alert" className="body-xs text-(--color-text-error)">
                  {hireFieldError(errors.additional_allowances?.[index])}
                </p>
              )}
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
        <Controller
          name="time_off_policy"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              aria-label="Time Off Policy"
              options={selectOptions(metadata.time_off_policy_types)}
              containerClassName="mb-4"
              errorMessage={errors.time_off_policy?.message}
            />
          )}
        />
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
              disabled={
                name !== "termination_notice" &&
                watch("time_off_policy") === "minimum_legal"
              }
              {...register(name, {
                onChange: () => {
                  if (name !== "termination_notice")
                    setValue("time_off_policy", "specific", {
                      shouldDirty: true,
                    });
                },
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
              onEdit={() => {
                setDeductionEdit(index);
                setDialog("deduction");
              }}
              onRemove={() => removeDeduction(index)}
            >
              <p>
                {metadata.deduction_types.find(
                  (type) => type.key === item.category,
                )?.label ?? item.category}
                {item.type ? ` | ${item.type}` : ""}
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
              {hireFieldError(errors.deductions?.[index]) && (
                <p role="alert" className="body-xs text-(--color-text-error)">
                  {hireFieldError(errors.deductions?.[index])}
                </p>
              )}
            </SavedEntry>
          ))}
        </div>
        {errors.deductions?.message && (
          <p role="alert" className="body-xs text-(--color-text-error)">
            {errors.deductions.message}
          </p>
        )}
      </section>

      {country === "CA" && (
        <section className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[#363146]">
              Dental Benefit Access
            </h3>
            <p className="mt-1 text-xs text-[#514A68]">
              Select a T4 code to tell us who has access to any dental benefits
              you offer as of December 31 of each year. Dental benefits can
              include health spending and wellness accounts. Even if they opted
              out, employees and their family members are still considered to
              have access to dental benefits.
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
                options={(configuration?.data?.t4_dental_codes ?? []).map(
                  (item) => ({
                    value: String(item.key),
                    label: `${item.key} — ${item.label}`,
                  }),
                )}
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
      )}
      {/* <section>
        <SectionHeaderBtn
          title="Tools and Devices"
          subtitle="Assign devices"
          addLabel="Add Device"
          onAdd={() => setDialog("device")}
        />
        {errors.devices?.message && (
          <p role="alert" className="body-xs text-(--color-text-error)">
            {errors.devices.message}
          </p>
        )}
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
      </section> */}

      {dialog === "allowance" && (
        <AllowanceDialog
          key={`allowance-${allowanceEdit?.group ?? "new"}-${allowanceEdit?.index ?? "new"}`}
          currency={currency}
          payFrequency={watch("pay_frequency")}
          onClose={closeDialog}
          initialValue={
            allowanceEdit
              ? allowanceEdit.group === "fixed"
                ? fixedAllowances[allowanceEdit.index]
                : additionalAllowances[allowanceEdit.index]
              : undefined
          }
          onSave={(allowance) => {
            if (!allowanceEdit) {
              if (allowance.allowance_type === "fixed") appendFixed(allowance);
              else appendAdditional(allowance);
              return;
            }
            if (allowanceEdit.group === "fixed") {
              if (allowance.allowance_type === "fixed")
                setValue(`fixed_allowances.${allowanceEdit.index}`, allowance);
              else {
                removeFixed(allowanceEdit.index);
                appendAdditional(allowance);
              }
            } else if (allowance.allowance_type === "fixed") {
              removeAdditional(allowanceEdit.index);
              appendFixed(allowance);
            } else {
              setValue(`additional_allowances.${allowanceEdit.index}`, allowance);
            }
          }}
        />
      )}
      {dialog === "deduction" && (
        <DeductionDialog
          key={`deduction-${deductionEdit ?? "new"}`}
          onClose={closeDialog}
          initialValue={
            deductionEdit == null ? undefined : deductions[deductionEdit]
          }
          onSave={(deduction) =>
            deductionEdit == null
              ? appendDeduction(deduction)
              : setValue(`deductions.${deductionEdit}`, deduction)
          }
        />
      )}
      {dialog === "device" && (
        <DeviceDialog onClose={closeDialog} onSave={appendDevice} />
      )}
      {dialog === "dental" && (
        <CompensationDialog
          title="T4 dental benefit codes"
          onClose={closeDialog}
          layout="table"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-center text-lg">
              <thead className="text-xl font-semibold text-(--color-text-heading)">
                <tr>
                  <th scope="col" className="px-4 py-4 text-left">
                    Code
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Access to employer-provided dental benefits
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Who's covered
                  </th>
                </tr>
              </thead>
              <tbody>
                {(configuration?.data?.t4_dental_codes ?? []).map((code) => (
                  <tr key={code.key}>
                    <th
                      scope="row"
                      className="whitespace-nowrap px-4 py-6 text-left font-normal"
                    >
                      Code {code.key}
                    </th>
                    <td className="px-4 py-6">
                      {Number(code.key) === 1 ? "No" : "Yes"}
                    </td>
                    <td className="px-4 py-6">{code.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompensationDialog>
      )}
    </div>
  );
};

export default CompensationStep;
