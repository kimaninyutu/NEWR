import { useFormContext, Controller } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import { Country } from "country-state-city";
import SearchableSelect from "@/components/shared/form/searchable-select";
import {
  useHiringMetadata,
  useHiringCountry,
  selectOptions,
} from "../../../hooks/hiring-form-context";

const EmployeeDetailsStep = ({
  showNationality = false,
}: {
  showNationality?: boolean;
}) => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

  const selectedCountry = watch("country");

  const metadata = useHiringMetadata();
  const configuration = useHiringCountry();
  const countryOptions = selectOptions(metadata.supported_countries).map(
    (item) => ({
      ...item,
      label: Country.getCountryByCode(item.value)?.name ?? item.label,
    }),
  );
  const stateOptions = selectOptions(configuration?.data?.provinces ?? []);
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
            allowedCountries={metadata.supported_countries.map(
              (country) => country.key,
            )}
            defaultCountry={metadata.supported_countries[0]?.key}
            label="Phone Number"
            name="phone"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.phone?.message}
            placeholder="Enter Phone Number"
          />
        )}
      />
      {showNationality && (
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
              searchPlaceholder="Search countries"
              placeholder="Select Nationality"
              options={Country.getAllCountries().map((country) => ({
                value: country.isoCode,
                label: country.name,
              }))}
              errorMessage={errors.nationality?.message}
              optional
            />
          )}
        />
      )}
      <Controller
        name="country"
        control={control}
        render={({ field }) => (
          <SearchableSelect
            label="Country"
            name="country"
            options={countryOptions}
            placeholder="Select Country"
            searchPlaceholder="Search countries"
            value={field.value ?? ""}
            onBlur={field.onBlur}
            onChange={(value) => {
              field.onChange(value);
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
          <SearchableSelect
            label="State/Province"
            name="state"
            searchPlaceholder="Search states"
            onBlur={field.onBlur}
            options={stateOptions}
            placeholder={
              selectedCountry
                ? stateOptions.length > 0
                  ? "Enter State/Province"
                  : "No states available"
                : "Select a country first"
            }
            value={field.value ?? ""}
            onChange={(value) => {
              field.onChange(value);
              setValue("city", "", { shouldValidate: true });
            }}
            disabled={
              !selectedCountry ||
              configuration?.loading ||
              stateOptions.length === 0
            }
            errorMessage={errors.state?.message}
            optional
          />
        )}
      />
      {configuration?.error && (
        <div role="alert" className="body-xs text-(--color-text-error)">
          {configuration.error}{" "}
          <button
            type="button"
            className="underline"
            onClick={configuration.retry}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
};

export default EmployeeDetailsStep;
