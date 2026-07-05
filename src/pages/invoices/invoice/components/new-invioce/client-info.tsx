import { useState, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useSelector } from "react-redux";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";
import { currencies } from "@/utils/constants/mock-data";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";
import Checkbox from "@/components/shared/form/checkbox";
import { invoiceService } from "@/api/services/invoice.services";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { InvoiceClient } from "@/utils/lib/types/invoice.types";

const ClientInfo = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

  const businessId = useSelector(selectBusinessId) as string;
  const [clients, setClients] = useState<InvoiceClient[]>([]);
  const [clientOptions, setClientOptions] = useState([
    { value: "", label: "Select existing client" },
  ]);
  const [selectedClientOption, setSelectedClientOption] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await invoiceService.listClients(businessId, {
          limit: 100,
        });
        const data = res.data.data.clients;
        setClients(data);
        setClientOptions([
          { value: "", label: "Select existing client" },
          ...data.map((c) => ({
            value: c.client_id,
            label: `${c.company_name} (${c.email})`,
          })),
        ]);
      } catch (error) {
        console.error("Failed to fetch clients", error);
      }
    };
    if (businessId) {
      fetchClients();
    }
  }, [businessId]);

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

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedClientOption(val);
    setValue("selected_client_id", val);

    if (val) {
      const selected = clients.find((c) => c.client_id === val);
      if (selected) {
        setValue("client_name", selected.company_name || "");
        setValue("client_email", selected.email || "");
        setValue("client_currency", selected.currency || "USD");
        setValue("client_address", selected.billing_address || "");
        setValue("client_country", selected.country || "");
        setValue("client_state", selected.state || "");
        setValue("client_city", selected.city || "");
        setValue("client_zip_code", selected.zip_code || "");
      }
    } else {
      setValue("client_name", "");
      setValue("client_email", "");
      setValue("client_address", "");
      setValue("client_country", "");
      setValue("client_state", "");
      setValue("client_city", "");
      setValue("client_zip_code", "");
    }
  };

  const handleNewClientClick = () => {
    setIsCreatingNew(true);
    setSelectedClientOption("");
    setValue("selected_client_id", "");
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

        <Select
          label="Select Client"
          name="selected_client_id"
          options={clientOptions}
          optional
          value={selectedClientOption}
          onChange={handleClientSelect}
        />

        {selectedClientOption && (
          <div className="bg-[#FAFAFD] rounded-lg p-6 border border-[#F3F4F6]">
            {(() => {
              const selectedClient = clients.find(
                (c) => c.client_id === selectedClientOption,
              );
              if (!selectedClient) return null;
              return (
                <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">
                      Company Name
                    </p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.company_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">Email</p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">Currency</p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.currency || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">
                      Billing Address
                    </p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.billing_address || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">City</p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.city || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">Country</p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.country || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#64748B] mb-1">
                      State/Region
                    </p>
                    <p className="text-[14px] font-medium text-[#1D1A27]">
                      {selectedClient.state || "N/A"}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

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
                  optional
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            <Input
              label="Billing Address"
              placeholder="42 Snowbird Drive, Banff"
              optional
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
                  optional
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
                  optional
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
                  optional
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
              optional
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
