import { useEffect } from "react";
import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import { Country } from "country-state-city";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  CURRENCIES,
  PAY_FREQUENCIES,
  TIME_OFF_POLICY_TYPES,
} from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { SectionHeaderBtn } from "@/pages/teams/common/section-header-btn";
import { EmptyPlaceholder } from "@/pages/teams/common/emptyPlaceholder";
import { ItemRow } from "@/pages/teams/common/itemRow";

const CompensationStep = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

  const signUpBonusEnabled = watch("sign_up_bonus_enabled");
  const timeOffPolicy = watch("time_off_policy");

  // Salary currency defaults from the country picked in Employee Details,
  // but only when that country's currency is one GET /hires/metadata
  // actually accepts (currently CAD/GBP/NGN/USD) — any other country
  // currency (e.g. EUR) would pass client validation but 422 on submit,
  // so we fall back to USD and let the user override via the dropdown.
  const country = watch("country");

  useEffect(() => {
    const countryCurrency = Country.getCountryByCode(country || "")?.currency;
    const supported = CURRENCIES.some((c) => c.value === countryCurrency);
    setValue("salary_currency", supported ? countryCurrency! : "USD", {
      shouldDirty: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, setValue]);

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

  return (
    <div className="space-y-6">
      <div className="w-full">
        <label className="block text-xs md:text-sm font-semibold text-[#363146] mb-2">
          Annual Salary<span className="text-[#f04c4c]">*</span>
        </label>
        <div className="flex items-center border border-[#DFDFEA] rounded overflow-hidden">
          <div className="shrink-0 relative">
            <div className="w-[1px] h-[60%] bg-[#eadfe1] absolute right-0 top-1/2 transform -translate-y-1/2"></div>
            <Controller
              name="salary_currency"
              control={control}
              render={({ field }) => (
                <select
                  className="py-2.5 pl-3 pr-1.5 text-xs font-semibold text-[#363146] outline-none bg-transparent"
                  value={field.value}
                  onChange={field.onChange}>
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

      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#363146]">
              Add Sign up Bonus
            </p>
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
            <Controller
              name="sign_up_bonus_amount"
              control={control}
              render={({ field }) => (
                <Input
                  placeholder="$20,000"
                  amount
                  optional
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  errorMessage={errors.sign_up_bonus_amount?.message}
                />
              )}
            />
          </div>
        )}
      </div>

      <div>
        <SectionHeaderBtn
          title="Fixed Allowance"
          subtitle="A one-time or reoccurring bonus or applied to the employee's paycheck."
          onAdd={() => appendFixed({ name: "", amount: "", frequency: "" })}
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
                hasFrequency
              />
            ))
          )}
        </div>
      </div>

      <div>
        <SectionHeaderBtn
          title="Additional Allowance"
          subtitle="An additional allowance is a payment given to an employee"
          onAdd={() =>
            appendAdditional({ name: "", amount: "", frequency: "" })
          }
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
                hasFrequency
              />
            ))
          )}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-[#363146]">Time Off</p>
        <p className="text-xs text-[#8B83A4] mt-0.5 mb-3">
          Select Time Off Policy
        </p>

        <div className="space-y-3">
          {TIME_OFF_POLICY_TYPES.map((policy) => (
            <Controller
              key={policy.value}
              name="time_off_policy"
              control={control}
              render={({ field }) => (
                <div
                  onClick={() => field.onChange(policy.value)}
                  className="flex items-center justify-between py-3 px-4 rounded border border-[#DFDFEA] transition-all cursor-pointer">
                  <span className="text-sm font-medium text-[#363146]">
                    {policy.label}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      field.value === policy.value
                        ? "border-[#3C329D] bg-[#3C329D]"
                        : "border-[#DFDFEA]"
                    }`}>
                    {field.value === policy.value && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>
              )}
            />
          ))}
        </div>
      </div>

      {timeOffPolicy === "specific" && (
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Sick Leave"
              type="number"
              placeholder="5 days"
              errorMessage={errors.sick_leave?.message}
              {...register("sick_leave")}
              optional
            />

            <Input
              label="Annual Leave"
              type="number"
              placeholder="20 days"
              {...register("annual_leave")}
              optional
              errorMessage={errors.annual_leave?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Termination Notice"
              type="number"
              placeholder="10 days"
              {...register("termination_notice")}
              optional
              errorMessage={errors.termination_notice?.message}
            />

            <Input
              label="Probation Period"
              type="number"
              placeholder="5 days"
              {...register("probation_period")}
              optional
              errorMessage={errors.probation_period?.message}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CompensationStep;
