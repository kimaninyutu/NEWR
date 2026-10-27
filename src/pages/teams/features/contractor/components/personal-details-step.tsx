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
        placeholder={
          contractorType === "individual" ? "John Doe" : "Enter Full Name"
        }
        optional={contractorType === "individual"}
        errorMessage={errors.full_name?.message}
        {...register("full_name")}
      />

      <Input
        label="Email Address"
        type="email"
        placeholder={
          contractorType === "individual"
            ? "Johndoe@gmail.com"
            : "Enter Email Address"
        }
        optional={contractorType === "individual"}
        errorMessage={errors.email?.message}
        {...register("email")}
      />

      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <PhoneInput
            label={`${contractorType === "individual" ? "Phone Number" : "Business number"}`}
            optional={contractorType === "individual"}
            defaultCountry={contractorType === "individual" ? "CA" : undefined}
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
            name="nationality"
            control={control}
            render={({ field }) => (
              <Select
                label="Nationality"
                name={field.name}
                options={countryOptions}
                placeholder="Canada"
                value={field.value ?? ""}
                onChange={field.onChange}
                optional
                errorMessage={errors.nationality?.message}
              />
            )}
          />
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <Select
                label="Country of Residence"
                name="country"
                options={countryOptions}
                placeholder="Canada"
                optional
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
                      ? "Alberta"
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
        </>
      )}
    </div>
  );
};

export default PersonalDetailsStep;
