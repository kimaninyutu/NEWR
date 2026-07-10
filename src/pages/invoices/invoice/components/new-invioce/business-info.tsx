import { useEffect, useState } from "react";
import { useLocation } from "@/hooks/use-location";
import { useFormContext, Controller } from "react-hook-form";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";
import FileInput from "@/components/shared/form/file-input";

const BusinessInfo = () => {
  const {
    register,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

  // Captured once on mount so picking a new file (which switches the field
  // value to a File) doesn't fight with the preview of a pre-existing logo URL.
  const [existingLogoPreview] = useState(() => {
    const val = getValues("company_logo");
    return typeof val === "string" ? val : undefined;
  });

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

  const businessCountry = watch("business_country");
  const businessState = watch("business_state");

  useEffect(() => {
    if (businessCountry && businessCountry !== selectedCountry) {
      handleCountryChange(businessCountry);
    }
  }, [businessCountry, selectedCountry, handleCountryChange]);

  useEffect(() => {
    if (businessState && businessState !== selectedState) {
      handleStateChange(businessState);
    }
  }, [businessState, selectedState, handleStateChange]);

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Business Information
      </h2>

      <div className="space-y-5">
        <Input
          label="Company Name"
          placeholder="Enter company name"
          {...register("company_name")}
          errorMessage={errors.company_name?.message}
        />

        <Input
          label="Email"
          type="email"
          placeholder="Enter your email"
          {...register("business_email")}
          errorMessage={errors.business_email?.message}
        />

        <Input
          label="Billing Address"
          placeholder="Enter billing address"
          {...register("billing_address")}
          errorMessage={errors.billing_address?.message}
        />

        <Controller
          name="business_country"
          control={control}
          render={({ field }) => (
            <Select
              label="Country"
              options={countries}
              {...field}
              onChange={(e) => {
                field.onChange(e);
                handleCountryChange(e.target.value);
                setValue("business_state", "");
                setValue("business_city", "");
              }}
              placeholder="Select Country"
              errorMessage={errors.business_country?.message}
            />
          )}
        />

        <Controller
          name="business_state"
          control={control}
          render={({ field }) => (
            <Select
              label="State/Region"
              options={states}
              {...field}
              onChange={(e) => {
                field.onChange(e);
                handleStateChange(e.target.value);
                setValue("business_city", "");
              }}
              disabled={!businessCountry || states.length === 0}
              placeholder="Select State"
              errorMessage={errors.business_state?.message}
            />
          )}
        />

        <Controller
          name="business_city"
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
                !businessCountry ||
                (!businessState && states.length > 0) ||
                cities.length === 0
              }
              placeholder="Select City"
              errorMessage={errors.business_city?.message}
            />
          )}
        />

        <Input
          label="ZIP Code"
          placeholder="1121105"
          {...register("business_zip_code")}
          errorMessage={errors.business_zip_code?.message}
        />

        {/* Company Logo Upload */}

        <Controller
          name="company_logo"
          control={control}
          render={({ field: { onChange } }) => (
            <FileInput
              name="company_logo"
              label="Logo"
              required
              accept=".jpg,.jpeg,.png,.webp"
              formatHint="JPG, PNG or WEBP (max 2MB)"
              defaultPreview={existingLogoPreview}
              errorMessage={errors.company_logo?.message as string}
              onChange={(files) =>
                onChange(files && files.length > 0 ? files[0] : null)
              }
            />
          )}
        />
      </div>
    </div>
  );
};

export default BusinessInfo;
