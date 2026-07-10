import { useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CloseIcon } from "@/components/shared/icons";
import { currencies } from "@/utils/constants/mock-data";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";
import {
  addClientSchema,
  type AddClientSchema,
} from "@/utils/lib/form-validation/invoice-validation";
import type { CreateClientPayload } from "@/utils/lib/types/invoice.types";
import Button from "@/components/shared/form/button";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (clientData: CreateClientPayload) => void;
  isSaving?: boolean;
  initialValues?: Partial<AddClientSchema>;
  title?: string;
}

export const AddClientModal = ({
  isOpen,
  onClose,
  onSave,
  isSaving = false,
  initialValues,
  title = "Add Client",
}: AddClientModalProps) => {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AddClientSchema>({
    resolver: zodResolver(addClientSchema),
  });

  const initialValuesRef = useRef(initialValues);
  initialValuesRef.current = initialValues;

  const {
    countries,
    states,
    cities,
    handleCountryChange,
    handleStateChange,
    handleCityChange,
  } = useLocation();

  const clientCountry = watch("country");
  const clientState = watch("state");

  useEffect(() => {
    if (clientCountry) handleCountryChange(clientCountry);
  }, [clientCountry, handleCountryChange]);

  useEffect(() => {
    if (clientState) handleStateChange(clientState);
  }, [clientState, handleStateChange]);

  // Reset form with initial values when modal opens
  useEffect(() => {
    if (isOpen) {
      reset(initialValuesRef.current ?? {});
    } else {
      reset({});
    }
  }, [isOpen, reset]);

  const onSubmit = (data: AddClientSchema) => {
    onSave({
      company_name: data.company_name,
      email: data.email,
      currency: data.currency,
      billing_address: data.billing_address,
      country: data.country,
      state: data.state,
      city: data.city,
      zip_code: data.zip_code,
      contact_name: data.contact_name,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="bg-white rounded-lg w-[450px] flex flex-col max-h-[90vh] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-[#1D1A27]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1"
          >
            <CloseIcon color="currentColor" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="overflow-y-auto px-6 py-4 space-y-4">
            <Input
              label="Company Name"
              placeholder="Dunder Mifflin"
              {...register("company_name")}
              errorMessage={errors.company_name?.message}
            />
            <Input
              label="Email"
              placeholder="info@dundermifflin.com"
              {...register("email")}
              errorMessage={errors.email?.message}
            />
            <Input
              label="Contact Name"
              placeholder="Jane Doe"
              optional
              {...register("contact_name")}
              errorMessage={errors.contact_name?.message}
            />
            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Select
                  label="Currency"
                  options={currencies}
                  optional
                  {...field}
                  errorMessage={errors.currency?.message}
                  placeholder="Select Currency"
                />
              )}
            />
            <Input
              label="Billing Address"
              placeholder="42 Snowbird Drive, Banff"
              optional
              {...register("billing_address")}
              errorMessage={errors.billing_address?.message}
            />

            <Controller
              name="country"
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
                    setValue("state", "");
                    setValue("city", "");
                  }}
                  placeholder="Select Country"
                  errorMessage={errors.country?.message}
                />
              )}
            />
            <Controller
              name="state"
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
                    setValue("city", "");
                  }}
                  disabled={!clientCountry || states.length === 0}
                  placeholder="Select State/Region"
                  errorMessage={errors.state?.message}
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
                  errorMessage={errors.city?.message}
                />
              )}
            />

            <Input
              label="ZIP Code"
              placeholder="T1L 1A1"
              optional
              {...register("zip_code")}
              errorMessage={errors.zip_code?.message}
            />
          </div>

          <div className="flex items-center gap-4 px-6 py-5 border-t border-gray-100 mt-auto">
            <Button
              onClick={onClose}
              color="WHITE"
              variant="SECONDARY"
              className="flex-1"
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="flex-1">
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
