import {type KybFullType } from "@/utils/lib/form-validation/kyb-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";
import { useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";

const BusinessDetailsForm = () => {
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

  const countryOfIncorporation = watch("countryOfIncorporation");
  const state = watch("state");

  // Sync useLocation hook with form data
  useEffect(() => {
    if (countryOfIncorporation && countryOfIncorporation !== selectedCountry) {
      handleCountryChange(countryOfIncorporation);
    }
  }, [countryOfIncorporation]);

  useEffect(() => {
    if (state && state !== selectedState) {
      handleStateChange(state);
    }
  }, [state]);

  return (
    <div className="mb-8 space-y-5">
      <Input
        label="Business Name"
        placeholder="Dunder Mifflin"
        {...register("businessName")}
        errorMessage={errors.businessName?.message}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Registration Number"
          placeholder="RC123456"
          {...register("registrationNumber")}
          errorMessage={errors.registrationNumber?.message}
        />
        <Input
          label="Trading Name (optional)"
          placeholder="Dunder Mifflin Inc."
          optional={true}
          {...register("tradingName")}
          errorMessage={errors.tradingName?.message}
        />
        
        <Controller
          name="countryOfIncorporation"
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
              errorMessage={errors.countryOfIncorporation?.message}
            />
          )}
        />

        <Controller
          name="countryOfOperation"
          control={control}
          render={({ field }) => (
            <Select
              label="Country of Operation"
              options={countries}
              {...field}
              placeholder="Select Country"
              errorMessage={errors.countryOfOperation?.message}
            />
          )}
        />

        <Input
          label="Business Email"
          placeholder="info@dundermifflin.com"
          type="email"
          {...register("businessEmail")}
          errorMessage={errors.businessEmail?.message}
        />

        <Controller
          name="businessPhoneNumber"
          control={control}
          render={({ field }) => (
            <PhoneInput
              label="Business Phone Number"
              placeholder="7010203040"
              {...field}
              errorMessage={errors.businessPhoneNumber?.message}
            />
          )}
        />
      </div>
      <Input
        label="Street Address"
        placeholder="Enter your street address"
        {...register("streetAddress")}
        errorMessage={errors.streetAddress?.message}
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
        {...register("postalCode")}
        errorMessage={errors.postalCode?.message}
      />
    </div>
  );
};

export default BusinessDetailsForm;
