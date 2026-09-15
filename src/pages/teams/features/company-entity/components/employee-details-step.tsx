import { useFormContext, Controller } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import { Country, State, City } from "country-state-city";
import Select from "@/components/shared/form/select";
import { useMemo } from "react";

const EmployeeDetailsStep = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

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

  const selectedState = watch("state");

  // Cities have no code of their own, so the option value is just the city
  // name — the same free-text string the API stores. Scope to the selected
  // state when one is available (a country-wide list can run into the
  // thousands); fall back to the full country list otherwise.
  const cityOptions = useMemo(() => {
    if (!selectedCountry) return [];
    const cities = selectedState
      ? City.getCitiesOfState(selectedCountry, selectedState)
      : (City.getCitiesOfCountry(selectedCountry) ?? []);

    const seen = new Set<string>();
    const options: { label: string; value: string }[] = [];
    for (const c of cities) {
      if (!seen.has(c.name)) {
        seen.add(c.name);
        options.push({ label: c.name, value: c.name });
      }
    }
    return options;
  }, [selectedCountry, selectedState]);

  return (
    <div className="space-y-5">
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
            label="Phone Number"
            name="phone"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.phone?.message}
            placeholder="Enter Phone Number"
          />
        )}
      />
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
              setValue("city", "", { shouldValidate: true });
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
            onChange={(e) => {
              field.onChange(e);
              setValue("city", "", { shouldValidate: true });
            }}
            disabled={!selectedCountry || stateOptions.length === 0}
            errorMessage={errors.state?.message}
            optional
          />
        )}
      />

      <Controller
        name="city"
        control={control}
        render={({ field }) => (
          <Select
            label="City"
            name="city"
            options={cityOptions}
            placeholder={
              selectedCountry
                ? cityOptions.length > 0
                  ? "Enter City"
                  : "No cities available"
                : "Select a country first"
            }
            value={field.value}
            onChange={field.onChange}
            disabled={!selectedCountry || cityOptions.length === 0}
            errorMessage={errors.city?.message}
            optional
          />
        )}
      />
    </div>
  );
};

export default EmployeeDetailsStep;
