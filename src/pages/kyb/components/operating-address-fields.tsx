import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import Checkbox from "@/components/shared/form/checkbox";
import Input from "@/components/shared/form/input";
import CityInput from "@/components/shared/form/city-input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";

export type OperatingAddressFormValues = {
  operating_same_as_registered: boolean;
  operating_street?: string | null;
  operating_city?: string | null;
  operating_state?: string | null;
  operating_zip_code?: string | null;
  operating_country?: string | null;
};

interface OperatingAddressFieldsProps {
  /** Top-up form: the business must enter a distinct operating address. */
  forceSeparate?: boolean;
}

const OperatingAddressFields = ({ forceSeparate = false }: OperatingAddressFieldsProps) => {
  const { control, register, watch, setValue, formState: { errors } } = useFormContext<OperatingAddressFormValues>();
  const { countries, states, cities, handleCountryChange, handleStateChange, selectedCountry, selectedState } = useLocation({ providerSafe: true });
  const sameAsRegistered = watch("operating_same_as_registered") && !forceSeparate;
  const country = watch("operating_country");
  const state = watch("operating_state");

  useEffect(() => {
    if (country && country !== selectedCountry) handleCountryChange(country);
  }, [country, selectedCountry, handleCountryChange]);

  useEffect(() => {
    if (state && state !== selectedState) handleStateChange(state);
  }, [state, selectedState, handleStateChange]);

  return (
    <div className="space-y-4">
      {!forceSeparate && (
        <Controller
          name="operating_same_as_registered"
          control={control}
          render={({ field }) => (
            <Checkbox
              label="Our operating address is the same as our registered address"
              checked={Boolean(field.value)}
              onChange={field.onChange}
            />
          )}
        />
      )}

      {!sameAsRegistered && (
        <>
          <Controller
            name="operating_country"
            control={control}
            render={({ field }) => (
              <Select
                label="Operating Country"
                options={countries}
                {...field}
                value={field.value ?? ""}
                onChange={(e) => {
                  field.onChange(e);
                  handleCountryChange(e.target.value);
                  setValue("operating_state", "");
                  setValue("operating_city", "");
                }}
                placeholder="Select Country"
                errorMessage={errors.operating_country?.message}
              />
            )}
          />
          <Input
            label="Operating Street Address"
            placeholder="Where your business operates from"
            {...register("operating_street")}
            errorMessage={errors.operating_street?.message}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="operating_state"
              control={control}
              render={({ field }) => (
                <Select
                  label="State/Province"
                  options={states}
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    field.onChange(e);
                    handleStateChange(e.target.value);
                    setValue("operating_city", "");
                  }}
                  disabled={!country || states.length === 0}
                  placeholder="Select State"
                  errorMessage={errors.operating_state?.message}
                />
              )}
            />
            <CityInput
              label="City"
              options={cities}
              placeholder="Type or select a city"
              {...register("operating_city")}
              disabled={!country}
              errorMessage={errors.operating_city?.message}
            />
          </div>
          <Input
            label="Postal Code"
            placeholder="115110"
            optional
            {...register("operating_zip_code")}
            errorMessage={errors.operating_zip_code?.message}
          />
        </>
      )}
    </div>
  );
};

export default OperatingAddressFields;
