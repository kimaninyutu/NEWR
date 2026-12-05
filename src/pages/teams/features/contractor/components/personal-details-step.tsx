import { useFormContext, Controller } from "react-hook-form";
import { Country, State } from "country-state-city";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import SearchableSelect from "@/components/shared/form/searchable-select";
import {
  useHiringCountry,
  selectOptions,
} from "../../../hooks/hiring-form-context";

export default function PersonalDetailsStep({
  contractorType,
}: {
  contractorType: ContractorType;
}) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ContractorFullType>();
  const country = useHiringCountry();
  const selectedCountry = watch("country");
  const countryOptions = Country.getAllCountries()
    .map((item) => ({ label: item.name, value: item.isoCode }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const configuredStateOptions = selectOptions(country?.data?.provinces ?? []);
  const stateOptions = configuredStateOptions.length
    ? configuredStateOptions
    : (selectedCountry
      ? State.getStatesOfCountry(selectedCountry).map((item) => ({
          label: item.name,
          value: item.isoCode,
        }))
      : []);
  return (
    <div className="space-y-5 max-w-3xl">
      {contractorType === "business" && (
        <Input
          label="Business Name"
          placeholder="Enter business name"
          errorMessage={errors.business_name?.message}
          {...register("business_name")}
        />
      )}
      <Input
        label="Full Name"
        placeholder="John Doe"
        optional={contractorType === "individual"}
        errorMessage={errors.full_name?.message}
        {...register("full_name")}
      />
      <Input
        label="Email Address"
        type="email"
        placeholder="Johndoe@gmail.com"
        optional={contractorType === "individual"}
        errorMessage={errors.email?.message}
        {...register("email")}
      />
      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <PhoneInput
            label={
              contractorType === "individual"
                ? "Phone Number"
                : "Business number"
            }
            optional={contractorType === "individual"}
            name="phone"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.phone?.message}
            placeholder="Enter Phone Number"
          />
        )}
      />
      {contractorType === "individual" && (
        <Controller
          name="nationality"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              label="Nationality"
              name={field.name}
              value={field.value ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Select Nationality"
              searchPlaceholder="Search countries"
              options={countryOptions}
              optional
              errorMessage={errors.nationality?.message}
            />
          )}
        />
      )}
      <Controller
        name="country"
        control={control}
        render={({ field }) => (
          <SearchableSelect
            label={
              contractorType === "business"
                ? "Business Country"
                : "Country of Residence"
            }
            name={field.name}
            value={field.value ?? ""}
            onBlur={field.onBlur}
            options={countryOptions}
            placeholder="Select Country"
            searchPlaceholder="Search countries"
            onChange={(value) => {
              field.onChange(value);
              setValue("state", "");
              setValue("city", "");
            }}
            errorMessage={errors.country?.message}
          />
        )}
      />
      <Controller
        name="state"
        control={control}
        render={({ field }) => (
          <SearchableSelect
            label="State/Province"
            name={field.name}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            searchPlaceholder="Search states"
            options={stateOptions}
            placeholder={
              country?.loading ? "Loading states…" : "Select State/Province"
            }
            disabled={
              !selectedCountry || country?.loading || !stateOptions.length
            }
            errorMessage={errors.state?.message}
            optional
          />
        )}
      />
      {country?.error && (
        <div role="alert" className="body-xs text-(--color-text-error)">
          {country.error}{" "}
          <button type="button" className="underline" onClick={country.retry}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
