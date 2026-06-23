import { useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import FormSelect from "@/components/shared/form-select";
import { useLocation } from "@/hooks/use-location";
import { useEffect } from "react";
import { currencies } from "@/utils/constants/mock-data";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";
import Checkbox from "@/components/shared/form/checkbox";

// TODO: Fetch real clients from API (GET /clients) and populate this list
const clientOptions = [{ value: "", label: "Select existing client" }];

const ClientInfo = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

  const [selectedClientOption, setSelectedClientOption] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);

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

  const clientCountry = watch("client_country");
  const clientState = watch("client_state");

  useEffect(() => {
    if (clientCountry && clientCountry !== selectedCountry) {
      handleCountryChange(clientCountry);
    }
  }, [clientCountry, selectedCountry, handleCountryChange]);

  useEffect(() => {
    if (clientState && clientState !== selectedState) {
      handleStateChange(clientState);
    }
  }, [clientState, selectedState, handleStateChange]);

  // TODO: When real API is ready, this handler should fetch the selected client's
  // details and pre-fill the form fields using setValue()
  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedClientOption(val);
    // Clear fields when selection changes
    setValue("client_name", "");
    setValue("client_email", "");
    setValue("client_address", "");
    setValue("client_country", "");
    setValue("client_state", "");
    setValue("client_city", "");
  };

  const handleNewClientClick = () => {
    setIsCreatingNew(true);
    setSelectedClientOption("");
    setValue("client_name", "");
    setValue("client_email", "");
    setValue("client_address", "");
    setValue("client_country", "");
    setValue("client_state", "");
    setValue("client_city", "");
    setValue("client_zip_code", "");
  };

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Client Information
      </h2>

      <div className="space-y-6">
        {/* Existing client picker */}
        <FormSelect
          label="Select Client"
          options={clientOptions}
          value={selectedClientOption}
          onChange={handleClientSelect}
        />

        {/* TODO: When API is ready, show a read-only preview card of the selected client here */}

        {/* New client toggle */}
        <div>
          <button
            type="button"
            onClick={handleNewClientClick}
            className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
              isCreatingNew
                ? "border border-[#3C329D] text-[#3C329D] bg-white"
                : "bg-[#EEEEF4] text-[#363146]"
            }`}
          >
            New Client
          </button>
        </div>

        {/* New client form */}
        {isCreatingNew && (
          <div className="space-y-5">
            <Input
              label="Company Name"
              placeholder="Dunder Mifflin"
              {...register("client_name")}
              errorMessage={errors.client_name?.message}
            />

            <Input
              label="Email"
              type="email"
              placeholder="info@dundermifflin.com"
              {...register("client_email")}
              errorMessage={errors.client_email?.message}
            />

            <Controller
              name="client_currency"
              control={control}
              render={({ field }) => (
                <Select
                  name="client_currency"
                  label="Currency"
                  options={currencies}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            <Input
              label="Billing Address"
              placeholder="42 Snowbird Drive, Banff"
              {...register("client_address")}
              errorMessage={errors.client_address?.message}
            />

            <Controller
              name="client_country"
              control={control}
              render={({ field }) => (
                <Select
                  label="Country"
                  options={countries}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleCountryChange(e.target.value);
                    setValue("client_state", "");
                    setValue("client_city", "");
                  }}
                  placeholder="Select Country"
                  errorMessage={errors.client_country?.message}
                />
              )}
            />

            <Controller
              name="client_state"
              control={control}
              render={({ field }) => (
                <Select
                  label="State/Region"
                  options={states}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleStateChange(e.target.value);
                    setValue("client_city", "");
                  }}
                  disabled={!clientCountry || states.length === 0}
                  placeholder="Select State"
                  errorMessage={errors.client_state?.message}
                />
              )}
            />

            <Controller
              name="client_city"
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
                    !clientCountry ||
                    (!clientState && states.length > 0) ||
                    cities.length === 0
                  }
                  placeholder="Select City"
                  errorMessage={errors.client_city?.message}
                />
              )}
            />

            <Input
              label="ZIP Code"
              placeholder="099023"
              {...register("client_zip_code")}
              errorMessage={errors.client_zip_code?.message}
            />

            <Controller
              name="save_client"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Checkbox
                  label="Save Client details"
                  checked={value ?? false}
                  onChange={onChange}
                />
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientInfo;
