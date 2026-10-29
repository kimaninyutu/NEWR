import { type KybFullType } from "@/utils/lib/form-validation/kyb-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import SearchableSelect from "@/components/shared/form/searchable-select";
import CityInput from "@/components/shared/form/city-input";
import KybComplianceFields from "./kyb-compliance-fields";
import OperatingAddressFields from "./operating-address-fields";
import { useLocation } from "@/hooks/use-location";
import { useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import type { OnboardingMetadataData } from "@/utils/lib/types/kyb.types";
import Textarea from "@/components/shared/form/textarea";
import type { RootState } from "@/utils/lib/store/store";
import { useSelector } from "react-redux";
import { useState } from "react";

interface BusinessDetailsFormProps {
  metadata: OnboardingMetadataData | null;
}

const BusinessDetailsForm = ({ metadata }: BusinessDetailsFormProps) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<KybFullType>();

  const [tinLabel, setTinLabel] = useState<string | null>(null);

  const {
    countries,
    states,
    cities,
    handleCountryChange,
    handleStateChange,
    selectedCountry,
    selectedState,
  } = useLocation({ providerSafe: true });

  const countryOfIncorporation = watch("incorporation_country");
  const phoneCountryCode = watch("phone_country_code");
  const state = watch("state");
  const accountPurpose = watch("account_purpose");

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

  useEffect(() => {
    const fetchIdentification = async () => {
      if (countryOfIncorporation) {
        try {
          const res = await fetch(
            `${import.meta.env.VITE_API_URL.replace(/\/business\/?$/, "").replace(/\/$/, "")}/kyc/identification?country=${encodeURIComponent(countryOfIncorporation)}&type=business`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (!res.ok) {
            const errText = await res.text();
            console.error(`API Error ${res.status}: ${errText}`);
            return;
          }

          const data = await res.json();

          let fetchedLabel = "Tax ID";
          if (data?.data?.label) {
            fetchedLabel = data.data.label;
          } else if (data?.label) {
            fetchedLabel = data.label;
          } else if (Array.isArray(data?.data) && data.data[0]?.label) {
            fetchedLabel = data.data[0].label;
          }

          setTinLabel(fetchedLabel);
          setValue("tin_label", fetchedLabel);
        } catch (error) {
          console.error("Failed to fetch identification data:", error);
        }
      }
    };
    fetchIdentification();
  }, [countryOfIncorporation, token, setValue]);

  const mapMetadataOptions = (items?: { key: string; label: string }[]) => {
    return (items || []).map((item) => ({
      value: item.key,
      label: item.label,
    }));
  };

  return (
    <div className="mb-8 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Business Name"
          placeholder="Dunder Mifflin"
          {...register("business_name")}
          errorMessage={errors.business_name?.message}
        />
        <Input
          label="Trading Name (optional)"
          placeholder="Dunder Mifflin Inc."
          optional={true}
          {...register("trading_name")}
          errorMessage={errors.trading_name?.message}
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
          label="Registration Number"
          placeholder="RC123456"
          {...register("registration_number")}
          errorMessage={errors.registration_number?.message}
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

        {tinLabel && (
          <Input
            label={tinLabel}
            placeholder="Enter your government-issued Tax number (Ex: Canada BN, US EIN, UK UTR)"
            {...register("tin_value")}
            errorMessage={errors.tin_value?.message}
            containerClassName="md:col-span-2"
          />
        )}
      </div>

      <div className="w-full">
        <Textarea
          label="Business Description"
          placeholder="Enter your business description"
          {...register("business_description")}
          errorMessage={errors.business_description?.message}
        />
      </div>

      <Input
        label="Website (optional)"
        placeholder="https://dundermifflin.com"
        optional={true}
        {...register("website")}
        errorMessage={errors.website?.message}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="industry_code"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              label="Industry"
              name={field.name}
              options={mapMetadataOptions(metadata?.industries)}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Select Industry"
              searchPlaceholder="Search industries"
              errorMessage={errors.industry_code?.message}
              containerClassName="md:col-span-2"
            />
          )}
        />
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

        <Textarea
          label="Describe your source of funds"
          placeholder="e.g. Revenue from subscriptions paid by logistics companies in Nigeria and Ghana"
          {...register("source_of_funds_description")}
          errorMessage={errors.source_of_funds_description?.message}
          containerClassName="md:col-span-2"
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

        <Controller
          name="expected_monthly_payments"
          control={control}
          render={({ field: { onChange, value, ...field } }) => {
            const displayValue = value
              ? Number(String(value).replace(/,/g, "")).toLocaleString("en-US")
              : "";

            return (
              <Input
                label="Expected Monthly Payments"
                placeholder="e.g. 250,000"
                type="text"
                {...field}
                value={displayValue}
                onChange={(e) => {
                  const rawValue = e.target.value
                    .replace(/,/g, "")
                    .replace(/\D/g, "");
                  onChange(rawValue);
                }}
                errorMessage={errors.expected_monthly_payments?.message}
              />
            );
          }}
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
              containerClassName="md:col-span-2"
            />
          )}
        />

        {accountPurpose === "other" && (
          <Input
            label="Describe the account purpose"
            placeholder="What you will use this account for"
            {...register("account_purpose_other")}
            errorMessage={errors.account_purpose_other?.message}
            containerClassName="md:col-span-2"
          />
        )}

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              label="Business Phone Number"
              placeholder="Enter your business phone number"
              {...field}
              errorMessage={errors.phone?.message}
              containerClassName="md:col-span-2"
              defaultCountry={phoneCountryCode || ""}
            />
          )}
        />
      </div>
      <Input
        label="Business Email"
        placeholder="info@dundermifflin.com"
        type="email"
        {...register("email")}
        errorMessage={errors.email?.message}
      />

      <Input
        label="Street Address"
        placeholder="Enter your street address"
        {...register("street")}
        errorMessage={errors.street?.message}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

        <CityInput
          label="City"
          options={cities}
          placeholder="Type or select your city"
          {...register("city")}
          disabled={!countryOfIncorporation}
          errorMessage={errors.city?.message}
        />
      </div>
      <Input
        label="Postal Code"
        placeholder="115110"
        {...register("zip_code")}
        errorMessage={errors.zip_code?.message}
      />

      <div className="space-y-4 pt-4 border-t border-[#EEEEF4]">
        <h2 className="text-base font-semibold text-[#1D1A27]">Operating Address</h2>
        <OperatingAddressFields />
      </div>

      <div className="space-y-4 pt-4 border-t border-[#EEEEF4]">
        <div>
          <h2 className="text-base font-semibold text-[#1D1A27]">Compliance</h2>
          <p className="text-sm text-[#514A68]">
            Our banking partners need these answers to offer USD, EUR and GBP accounts.
          </p>
        </div>
        <KybComplianceFields activities={metadata?.high_risk_activities ?? []} />
      </div>
    </div>
  );
};

export default BusinessDetailsForm;
