import { useFormContext, Controller } from "react-hook-form";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import { Country } from "country-state-city";
import {
  useHiringMetadata,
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
  const metadata = useHiringMetadata();
  const country = useHiringCountry();
  const selectedCountry = watch("country");
  const countryOptions = selectOptions(metadata.supported_countries).map(
    (item) => ({
      ...item,
      label: Country.getCountryByCode(item.value)?.name ?? item.label,
    }),
  );
  const stateOptions = selectOptions(country?.data?.provinces ?? []);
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
            allowedCountries={metadata.supported_countries.map(
              (country) => country.key,
            )}
            defaultCountry={metadata.supported_countries[0]?.key}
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
            <Select
              label="Nationality"
              {...field}
              value={field.value ?? ""}
              options={Country.getAllCountries().map((item) => ({
                label: item.name,
                value: item.isoCode,
              }))}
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
          <Select
            label={
              contractorType === "business"
                ? "Business Country"
                : "Country of Residence"
            }
            {...field}
            options={countryOptions}
            onChange={(event) => {
              field.onChange(event);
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
          <Select
            label="State/Province"
            {...field}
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
