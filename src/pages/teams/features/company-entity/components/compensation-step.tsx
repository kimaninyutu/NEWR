import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  PAY_FREQUENCIES,
  LEAVE_DAY_OPTIONS,
  PROBATION_OPTIONS,
  CURRENCIES,
} from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { SectionHeaderBtn } from "@/pages/teams/common/section-header-btn";
import { EmptyPlaceholder } from "@/pages/teams/common/emptyPlaceholder";
import { ItemRow } from "@/pages/teams/common/itemRow";
import { ClockIcon } from "@/components/shared/icons";


const CompensationStep = () => {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

  const signUpBonusEnabled = watch("sign_up_bonus_enabled");
  const timeOffPolicy = watch("time_off_policy");
  const maternityEnabled = watch("maternity_leave_enabled");
  const paternityEnabled = watch("paternity_leave_enabled");
  const parentalEnabled = watch("parental_leave_enabled");

  const {
    fields: fixedAllowances,
    append: appendFixed,
    remove: removeFixed,
  } = useFieldArray({ control, name: "fixed_allowances" });

  const {
    fields: additionalAllowances,
    append: appendAdditional,
    remove: removeAdditional,
  } = useFieldArray({ control, name: "additional_allowances" });

  const {
    fields: toolsDevices,
    append: appendTool,
    remove: removeTool,
  } = useFieldArray({ control, name: "tools_and_devices" });

  const {
    fields: healthcare,
    append: appendHealthcare,
    remove: removeHealthcare,
  } = useFieldArray({ control, name: "healthcare" });

  const {
    fields: pension,
    append: appendPension,
    remove: removePension,
  } = useFieldArray({ control, name: "pension" });

  return (
    <div className="space-y-6">
      {/* Annual Salary with Currency */}
      <div className="w-full">
        <label className="block text-xs md:text-sm font-semibold text-[#363146] mb-2">
          Annual Salary<span className="text-[#f04c4c]">*</span>
        </label>
        <div className="flex items-center border border-[#DFDFEA] rounded overflow-hidden">
          <div className="w-18 shrink-0 relative px-2">
            <div className="w-[1px] h-[60%] bg-[#eadfe1] absolute right-0 top-1/2 transform -translate-y-1/2"></div>
            <Controller
              name="salary_currency"
              control={control}
              render={({ field }) => (
                <select
                  value={field.value}
                  onChange={field.onChange}
                  className="w-full py-2.5 text-xs font-semibold text-[#363146] bg-transparent outline-none cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
          <input
            type="text"
            placeholder="120,000"
            className="flex-1 px-3 py-2.5 text-sm text-[#363146] outline-none placeholder:text-[#A8A3BC] placeholder:text-xs"
            {...register("annual_salary")}
          />
        </div>
        {errors.annual_salary?.message && (
          <p className="text-[10px] md:text-xs mt-1.5 text-[#f04c4c]">
            {errors.annual_salary.message}
          </p>
        )}
      </div>

      {/* Pay Frequency */}
      <Controller
        name="pay_frequency"
        control={control}
        render={({ field }) => (
          <Select
            label="Pay Frequency"
            name="pay_frequency"
            options={PAY_FREQUENCIES}
            placeholder="Monthly"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.pay_frequency?.message}
          />
        )}
      />

      {/* Sign Up Bonus */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#363146]">Add Sign up Bonus</p>
            <p className="text-xs text-[#8B83A4] mt-0.5">
              One time payment to the employee as part of their first payroll
            </p>
          </div>
          <Controller
            name="sign_up_bonus_enabled"
            control={control}
            render={({ field }) => (
              <Toggle checked={!!field.value} onChange={field.onChange} />
            )}
          />
        </div>
        {signUpBonusEnabled && (
          <div className="mt-3">
            <Input
              placeholder="$20,000"
              amount
              optional
              {...register("sign_up_bonus_amount")}
            />
          </div>
        )}
      </div>

      {/* Fixed Allowance */}
      <div>
        <SectionHeaderBtn
          title="Fixed Allowance"
          subtitle="A one-time or reoccurring bonus or applied to the employee's paycheck."
          onAdd={() => appendFixed({ name: "", amount: "" })}
          addLabel="Add Allowance"
        />
        <div className="mt-3 space-y-2">
          {fixedAllowances.length === 0 ? (
            <EmptyPlaceholder message="No Fixed allowance added yet" />
          ) : (
            fixedAllowances.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="fixed_allowances"
                onRemove={() => removeFixed(index)}
                placeholder="Feeding Allowance"
              />
            ))
          )}
        </div>
      </div>

      {/* Additional Allowance */}
      <div>
        <SectionHeaderBtn
          title="Additional Allowance"
          subtitle="An additional allowance is a payment given to an employee"
          onAdd={() => appendAdditional({ name: "", amount: "" })}
          addLabel="Add Allowance"
        />
        <div className="mt-3 space-y-2">
          {additionalAllowances.length === 0 ? (
            <EmptyPlaceholder message="No Additional allowance added yet" />
          ) : (
            additionalAllowances.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="additional_allowances"
                onRemove={() => removeAdditional(index)}
                placeholder="Transport Allowance"
              />
            ))
          )}
        </div>
      </div>

      {/* Time Off Section */}
      <div>
        <p className="text-sm font-semibold text-[#363146]">Time Off</p>
        <p className="text-xs text-[#8B83A4] mt-0.5 mb-3">Select Time Off Policy</p>

        <div className="space-y-3">
          {(["minimum_legal", "specific"] as const).map((policy) => (
            <Controller
              key={policy}
              name="time_off_policy"
              control={control}
              render={({ field }) => (
                <div
                  onClick={() => field.onChange(policy)}
                  className={`flex items-center justify-between py-3 px-4 rounded border border-[#DFDFEA] transition-all cursor-pointer `}
                >
                  <div className="flex items-center gap-3">
                    <ClockIcon />
                    <span className="text-sm font-medium text-[#363146]">
                      {policy === "minimum_legal"
                        ? "Minimum Legal Requirement"
                        : "Specific Time Off"}
                    </span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${field.value === policy
                      ? "border-[#3C329D] bg-[#3C329D]"
                      : "border-[#DFDFEA]"
                      }`}
                  >
                    {field.value === policy && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>
              )}
            />
          ))}
        </div>
      </div>

      {/* Specific Time Off fields */}
      {timeOffPolicy === "specific" && (
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="sick_leave"
              control={control}
              render={({ field }) => (
                <Select
                  label="Sick Leave"
                  name="sick_leave"
                  options={LEAVE_DAY_OPTIONS}
                  placeholder="5 Days"
                  value={field.value}
                  onChange={field.onChange}
                  optional
                />
              )}
            />
            <Controller
              name="annual_leave"
              control={control}
              render={({ field }) => (
                <Select
                  label="Annual Leave"
                  name="annual_leave"
                  options={LEAVE_DAY_OPTIONS}
                  placeholder="20 Days"
                  value={field.value}
                  onChange={field.onChange}
                  optional
                />
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="personal_leave"
              control={control}
              render={({ field }) => (
                <Select
                  label="Personal Leave"
                  name="personal_leave"
                  options={LEAVE_DAY_OPTIONS}
                  placeholder="10 Days"
                  value={field.value}
                  onChange={field.onChange}
                  optional
                />
              )}
            />
            <Controller
              name="termination_notice"
              control={control}
              render={({ field }) => (
                <Select
                  label="Termination Notice"
                  name="termination_notice"
                  options={LEAVE_DAY_OPTIONS}
                  placeholder="5 Days"
                  value={field.value}
                  onChange={field.onChange}
                  optional
                />
              )}
            />
          </div>

          {/* Maternity, Paternity, Parental leave rows */}
          {[
            {
              key: "maternity_leave_enabled" as const,
              leaveKey: "maternity_leave" as const,
              label: "Maternity Leave",
              enabled: maternityEnabled,
            },
            {
              key: "paternity_leave_enabled" as const,
              leaveKey: "paternity_leave" as const,
              label: "Paternity Leave",
              enabled: paternityEnabled,
            },
            {
              key: "parental_leave_enabled" as const,
              leaveKey: "parental_leave" as const,
              label: "Parental Leave",
              enabled: parentalEnabled,
            },
          ].map(({ key, leaveKey, label, enabled }) => (
            <div key={key} className="flex items-center gap-4">
              <Controller
                name={key}
                control={control}
                render={({ field }) => (
                  <label className="flex items-center gap-2.5 cursor-pointer min-w-[140px]">
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${field.value
                        ? "bg-[#3C329D] border border-[#3C329D]"
                        : "border border-[#DFDFEA]"
                        }`}
                    >
                      {field.value && (
                        <svg
                          width="10"
                          height="8"
                          viewBox="0 0 10 8"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={!!field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    <span className="text-xs font-semibold text-[#363146]">
                      {label}
                    </span>
                  </label>
                )}
              />
              <div className="flex-1">
                <Controller
                  name={leaveKey}
                  control={control}
                  render={({ field }) => (
                    <Select
                      name={leaveKey}
                      options={LEAVE_DAY_OPTIONS}
                      placeholder="Select days"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!enabled}
                      optional
                    />
                  )}
                />
              </div>
            </div>
          ))}

          {/* Probation Period */}
          <Controller
            name="probation_period"
            control={control}
            render={({ field }) => (
              <Select
                label="Probation Period"
                name="probation_period"
                options={PROBATION_OPTIONS}
                placeholder="30 Days"
                value={field.value}
                onChange={field.onChange}
                optional
              />
            )}
          />
        </div>
      )}

      {/* Tools and Devices */}
      <div>
        <SectionHeaderBtn
          title="Tools and Devices"
          subtitle="Assign devices"
          onAdd={() => appendTool({ name: "" })}
          addLabel="Add Device"
        />
        <div className="mt-3 space-y-2">
          {toolsDevices.length === 0 ? (
            <EmptyPlaceholder message="No Device assigned yet" />
          ) : (
            toolsDevices.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="tools_and_devices"
                onRemove={() => removeTool(index)}
                placeholder="MacBook M1 Pro 2021"
                hasAmount={false}
              />
            ))
          )}
        </div>
      </div>

      {/* Healthcare */}
      <div>
        <SectionHeaderBtn
          title="Healthcare"
          subtitle="Ensure employee is covered by a healthcare option"
          onAdd={() => appendHealthcare({ name: "" })}
          addLabel="Add Healthcare"
        />
        <div className="mt-3 space-y-2">
          {healthcare.length === 0 ? (
            <EmptyPlaceholder message="No Healthcare plan added yet" />
          ) : (
            healthcare.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="healthcare"
                onRemove={() => removeHealthcare(index)}
                placeholder="Alliance HMO"
                hasAmount={false}
              />
            ))
          )}
        </div>
      </div>

      {/* Pension */}
      <div>
        <SectionHeaderBtn
          title="Pension"
          subtitle="Choose a pension provider and plan for employee"
          onAdd={() => appendPension({ name: "" })}
          addLabel="Add Pension"
        />
        <div className="mt-3 space-y-2">
          {pension.length === 0 ? (
            <EmptyPlaceholder message="No Pension plan added yet" />
          ) : (
            pension.map((field, index) => (
              <ItemRow
                key={field.id}
                index={index}
                namePrefix="pension"
                onRemove={() => removePension(index)}
                placeholder="Leadway Premium"
                hasAmount={false}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CompensationStep;
