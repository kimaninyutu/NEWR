import { useFormContext, Controller } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import { Country, State } from "country-state-city";
import Select from "@/components/shared/form/select";
import { useMemo } from "react";
import type { ContractorType } from "@/utils/lib/form-validation/contractor-validation";

const PersonalDetailsStep = ({
  contractorType,
}: {
  contractorType: ContractorType;
}) => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ContractorFullType>();

  const selectedCountry = watch("country");

  const countryOptions = useMemo(
    () =>
      Country.getAllCountries().map((c) => ({
        label: c.name,
        value: c.isoCode,
      })),
    [],
  );

  const stateOptions = useMemo(() => {
    if (!selectedCountry) return [];
    return State.getStatesOfCountry(selectedCountry).map((s) => ({
      label: s.name,
      value: s.isoCode,
    }));
  }, [selectedCountry]);

  return (
    <div className="space-y-5 max-w-3xl">
      <Input
        label="Full Name"
        placeholder="Enter Full Name"
        errorMessage={errors.full_name?.message}
        {...register("full_name")}
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="Enter Email Address"
        errorMessage={errors.email?.message}
        {...register("email")}
      />

      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <PhoneInput
            label={`${contractorType === "individual" ? "Phone number" : "Business number"}`}
            name="phone"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.phone?.message}
            placeholder="Enter Phone Number"
          />
        )}
      />

      {contractorType === "individual" && (
        <>
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <Select
                label="Country"
                name="country"
                options={countryOptions}
                placeholder="Enter Country"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  setValue("state", "", { shouldValidate: true });
                }}
                errorMessage={errors.country?.message}
              />
            )}
          />

          <Controller
            name="state"
            control={control}
            render={({ field }) => (
              <Select
                label="State/Province"
                name="state"
                options={stateOptions}
                placeholder={
                  selectedCountry
                    ? stateOptions.length > 0
                      ? "Enter State/Province"
                      : "No states available"
                    : "Select a country first"
                }
                value={field.value}
                onChange={field.onChange}
                disabled={!selectedCountry || stateOptions.length === 0}
                errorMessage={errors.state?.message}
                optional
              />
            )}
          />

          <Input
            label="City"
            placeholder="Enter City"
            errorMessage={errors.city?.message}
            optional
            {...register("city")}
          />
        </>
      )}
    </div>
  );
};

export default PersonalDetailsStep;
