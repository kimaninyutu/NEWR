import { Controller, useFormContext } from "react-hook-form";
import Checkbox from "@/components/shared/form/checkbox";
import Textarea from "@/components/shared/form/textarea";
import type { OnboardingMetadataItem } from "@/utils/lib/types/kyb.types";
import { cn } from "@/utils/utils";

// Subset of form fields this section reads and writes; both the onboarding form and the
// global wallet top-up form carry them.
export type KybComplianceFormValues = {
  high_risk_activities: string[];
  high_risk_activities_explanation?: string | null;
  operates_in_prohibited_countries: boolean | null;
  conducts_money_services: boolean | null;
  money_services_description?: string | null;
  money_services_through_platform?: boolean | null;
  has_material_intermediary_ownership: boolean | null;
};

const NONE = "none_of_the_above";

interface YesNoFieldProps {
  label: string;
  helperText?: string;
  value: boolean | null | undefined;
  onChange: (value: boolean) => void;
  errorMessage?: string;
}

const YesNoField = ({ label, helperText, value, onChange, errorMessage }: YesNoFieldProps) => (
  <div className="flex flex-col gap-2">
    <p className="text-sm font-medium text-[#1D1A27]">{label}</p>
    {helperText && <p className="text-xs text-[#8B83A4]">{helperText}</p>}
    <div className="flex gap-3">
      {[true, false].map((option) => (
        <button
          key={String(option)}
          type="button"
          onClick={() => onChange(option)}
          className={cn(
            "px-5 py-2 rounded-lg border text-sm transition-colors",
            value === option
              ? "border-[#3C329D] bg-[#3C329D] text-white"
              : "border-[#E3E5E8] bg-white text-[#514A68] hover:border-[#3C329D]",
          )}>
          {option ? "Yes" : "No"}
        </button>
      ))}
    </div>
    {errorMessage && <p className="text-xs text-red-500">{errorMessage}</p>}
  </div>
);

interface KybComplianceFieldsProps {
  activities: OnboardingMetadataItem[];
  /** Restrict to these fields (top-up form); all fields render when omitted. */
  fields?: Array<keyof KybComplianceFormValues>;
}

const KybComplianceFields = ({ activities, fields }: KybComplianceFieldsProps) => {
  const { control, register, watch, formState: { errors } } = useFormContext<KybComplianceFormValues>();
  const show = (field: keyof KybComplianceFormValues) => !fields || fields.includes(field);
  const selected = watch("high_risk_activities") ?? [];
  const conductsMoneyServices = watch("conducts_money_services");

  const toggleActivity = (current: string[], key: string, checked: boolean): string[] => {
    if (key === NONE) return checked ? [NONE] : [];
    const withoutNone = current.filter((item) => item !== NONE && item !== key);
    return checked ? [...withoutNone, key] : withoutNone;
  };

  return (
    <div className="space-y-6">
      {show("high_risk_activities") && (
        <Controller
          name="high_risk_activities"
          control={control}
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-[#1D1A27]">
                Does your business conduct any of these activities?
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activities.map((activity) => (
                  <Checkbox
                    key={activity.key}
                    label={activity.label}
                    checked={(field.value ?? []).includes(activity.key)}
                    onChange={(checked) => field.onChange(toggleActivity(field.value ?? [], activity.key, checked))}
                  />
                ))}
              </div>
              {errors.high_risk_activities?.message && (
                <p className="text-xs text-red-500">{errors.high_risk_activities.message}</p>
              )}
            </div>
          )}
        />
      )}

      {show("high_risk_activities_explanation") && selected.length > 0 && !selected.includes(NONE) && (
        <Textarea
          label="Describe these activities"
          placeholder="Tell us how your business is involved and how it is licensed or regulated"
          {...register("high_risk_activities_explanation")}
          errorMessage={errors.high_risk_activities_explanation?.message}
        />
      )}

      {show("operates_in_prohibited_countries") && (
        <Controller
          name="operates_in_prohibited_countries"
          control={control}
          render={({ field }) => (
            <YesNoField
              label="Does your business operate in or transact with sanctioned or prohibited countries?"
              helperText="For example Cuba, Iran, North Korea, Russia or Syria."
              value={field.value}
              onChange={field.onChange}
              errorMessage={errors.operates_in_prohibited_countries?.message}
            />
          )}
        />
      )}

      {show("conducts_money_services") && (
        <Controller
          name="conducts_money_services"
          control={control}
          render={({ field }) => (
            <YesNoField
              label="Does your business provide money services to others?"
              helperText="Remittances, payment processing, currency exchange, or holding funds for clients."
              value={field.value}
              onChange={field.onChange}
              errorMessage={errors.conducts_money_services?.message}
            />
          )}
        />
      )}

      {show("money_services_description") && conductsMoneyServices && (
        <Textarea
          label="Describe your money services"
          placeholder="What services you offer, to whom, and under which licences"
          {...register("money_services_description")}
          errorMessage={errors.money_services_description?.message}
        />
      )}

      {show("money_services_through_platform") && conductsMoneyServices && (
        <Controller
          name="money_services_through_platform"
          control={control}
          render={({ field }) => (
            <YesNoField
              label="Will these money services run through your RollaPay account?"
              value={field.value}
              onChange={field.onChange}
              errorMessage={errors.money_services_through_platform?.message}
            />
          )}
        />
      )}

      {show("has_material_intermediary_ownership") && (
        <Controller
          name="has_material_intermediary_ownership"
          control={control}
          render={({ field }) => (
            <YesNoField
              label="Is 25% or more of your business owned through another company, trust or other entity?"
              value={field.value}
              onChange={field.onChange}
              errorMessage={errors.has_material_intermediary_ownership?.message}
            />
          )}
        />
      )}
    </div>
  );
};

export default KybComplianceFields;
