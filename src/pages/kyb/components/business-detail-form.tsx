import { type KybFullType } from "@/utils/lib/form-validation/kyb-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";
import { useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import type { OnboardingMetadataData } from "@/utils/lib/types/kyb.types";
import Textarea from "@/components/shared/form/textarea";

interface BusinessDetailsFormProps {
  metadata: OnboardingMetadataData | null;
}

const BusinessDetailsForm = ({ metadata }: BusinessDetailsFormProps) => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<KybFullType>();

  const {
    countries,
    states,
    cities,
    handleCountryChange,
    handleStateChange,
    handleCityChange,
    selectedCountry,
    selectedState,
  } = useLocation();

  const countryOfIncorporation = watch("incorporation_country");
  const state = watch("state");

  // Sync useLocation hook with form data
  useEffect(() => {
    if (countryOfIncorporation && countryOfIncorporation !== selectedCountry) {
      handleCountryChange(countryOfIncorporation);
    }
  }, [countryOfIncorporation, selectedCountry, handleCountryChange]);

  useEffect(() => {
    if (state && state !== selectedState) {
      handleStateChange(state);
    }
  }, [state, selectedState, handleStateChange]);

  const mapMetadataOptions = (items?: { key: string; label: string }[]) => {
    return (items || []).map((item) => ({
      value: item.key,
      label: item.label,
    }));
  };

  return (
    <div className="mb-8 space-y-5">
      <Input
        label="Business Name"
        placeholder="Dunder Mifflin"
        {...register("business_name")}
        errorMessage={errors.business_name?.message}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Registration Number"
          placeholder="RC123456"
          {...register("registration_number")}
          errorMessage={errors.registration_number?.message}
        />
        <Input
          label="Trading Name (optional)"
          placeholder="Dunder Mifflin Inc."
          optional={true}
          {...register("trading_name")}
          errorMessage={errors.trading_name?.message}
        />

        <Controller
          name="incorporation_country"
          control={control}
          render={({ field }) => (
            <Select
              label="Country of Incorporation"
              options={countries}
              {...field}
              onChange={(e) => {
                field.onChange(e);
                handleCountryChange(e.target.value);
                setValue("state", "");
                setValue("city", "");
              }}
              placeholder="Select Country"
              errorMessage={errors.incorporation_country?.message}
            />
          )}
        />

        <Input
          label="Incorporation Date"
          type="date"
          {...register("incorporation_date")}
          errorMessage={errors.incorporation_date?.message}
        />

        <Controller
          name="business_type"
          control={control}
          render={({ field }) => (
            <Select
              label="Business Type"
              options={mapMetadataOptions(metadata?.business_type)}
              {...field}
              placeholder="Select Business Type"
              errorMessage={errors.business_type?.message}
            />
          )}
        />

        <Input
          label="Industry Type"
          placeholder="e.g. Software & SaaS"
          {...register("industry_type")}
          errorMessage={errors.industry_type?.message}
        />
      </div>

      <div className="w-full">
        
        <Textarea
          label="Business Description"
          placeholder="Enter a brief description of your business (max 1000 characters)"
          {...register("business_description")}
          errorMessage={errors.business_description?.message}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Controller
          name="source_of_funds"
          control={control}
          render={({ field }) => (
            <Select
              label="Source of Funds"
              options={mapMetadataOptions(metadata?.source_of_funds)}
              {...field}
              placeholder="Select Source of Funds"
              errorMessage={errors.source_of_funds?.message}
            />
          )}
        />

        <Controller
          name="estimated_annual_revenue"
          control={control}
          render={({ field }) => (
            <Select
              label="Estimated Annual Revenue"
              options={mapMetadataOptions(metadata?.estimated_annual_revenue)}
              {...field}
              placeholder="Select Annual Revenue"
              errorMessage={errors.estimated_annual_revenue?.message}
            />
          )}
        />

        <Input
          label="Expected Monthly Payments"
          placeholder="e.g. 250"
          type="number"
          {...register("expected_monthly_payments")}
          errorMessage={errors.expected_monthly_payments?.message}
        />

        <Controller
          name="account_purpose"
          control={control}
          render={({ field }) => (
            <Select
              label="Account Purpose"
              options={mapMetadataOptions(metadata?.account_purpose)}
              {...field}
              placeholder="Select Account Purpose"
              errorMessage={errors.account_purpose?.message}
            />
          )}
        />

        <Input
          label="Business Email"
          placeholder="info@dundermifflin.com"
          type="email"
          {...register("email")}
          errorMessage={errors.email?.message}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              label="Business Phone Number"
              placeholder="7010203040"
              {...field}
              errorMessage={errors.phone?.message}
            />
          )}
        />
      </div>

      <Input
        label="Street Address"
        placeholder="Enter your street address"
        {...register("street")}
        errorMessage={errors.street?.message}
      />
      <div className="grid grid-cols-2 gap-4">
        <Controller
          name="state"
          control={control}
          render={({ field }) => (
            <Select
              label="State/Province"
              options={states}
              {...field}
              onChange={(e) => {
                field.onChange(e);
                handleStateChange(e.target.value);
                setValue("city", "");
              }}
              disabled={!countryOfIncorporation || states.length === 0}
              errorMessage={errors.state?.message}
              placeholder="Select State"
            />
          )}
        />

        <Controller
          name="city"
          control={control}
          render={({ field }) => (
            <Select
              label="City"
              options={cities}
              {...field}
              onChange={(e) => {
                field.onChange(e);
                handleCityChange(e.target.value);
              }}
              disabled={
                !countryOfIncorporation ||
                (!state && states.length > 0) ||
                cities.length === 0
              }
              placeholder="Select City"
              errorMessage={errors.city?.message}
            />
          )}
        />
      </div>
      <Input
        label="Postal Code"
        placeholder="115110"
        {...register("zip_code")}
        errorMessage={errors.zip_code?.message}
      />
    </div>
  );
};

export default BusinessDetailsForm;
