import type { BusinessDetailType } from "@/utils/lib/form-validation/kyb-validation";
import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";
import { useEffect } from "react";

interface BusinessDetailsFormProps {
  formData: BusinessDetailType;
  setFormData: React.Dispatch<React.SetStateAction<BusinessDetailType>>;
  errors: Record<string, string>;
}

const BusinessDetailsForm = ({
  formData,
  setFormData,
  errors,
}: BusinessDetailsFormProps) => {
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

  // Sync useLocation hook with formData when it's passed down
  useEffect(() => {
    if (
      formData.countryOfIncorporation &&
      formData.countryOfIncorporation !== selectedCountry
    ) {
      handleCountryChange(formData.countryOfIncorporation);
    }
  }, [formData.countryOfIncorporation]);

  useEffect(() => {
    if (formData.state && formData.state !== selectedState) {
      handleStateChange(formData.state);
    }
  }, [formData.state]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  return (
    <div className="mb-8 space-y-5">
      <Input
        label="Business Name"
        name="businessName"
        placeholder="Dunder Mifflin"
        value={formData.businessName}
        onChange={handleInputChange}
        errorMessage={errors.businessName}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Registration Number"
          name="registrationNumber"
          placeholder="RC123456"
          value={formData.registrationNumber}
          onChange={handleInputChange}
          errorMessage={errors.registrationNumber}
        />
        <Input
          label="Trading Name (optional)"
          name="tradingName"
          placeholder="Dunder Mifflin Inc."
          optional={true}
          value={formData.tradingName}
          onChange={handleInputChange}
          errorMessage={errors.tradingName}
        />
        <Select
          label="Country of Incorporation"
          name="countryOfIncorporation"
          options={countries}
          value={formData.countryOfIncorporation}
          onChange={(e) => {
            handleInputChange(e);
            handleCountryChange(e.target.value);
            setFormData((prev: BusinessDetailType) => ({
              ...prev,
              countryOfIncorporation: e.target.value,
              state: "",
              city: "",
            }));
          }}
          placeholder="Select Country"
          errorMessage={errors.countryOfIncorporation}
        />
        <Select
          label="Country of Operation"
          name="countryOfOperation"
          options={countries}
          value={formData.countryOfOperation}
          onChange={handleInputChange}
          placeholder="Select Country"
          errorMessage={errors.countryOfOperation}
        />
        <Input
          label="Business Email"
          name="businessEmail"
          placeholder="info@dundermifflin.com"
          type="email"
          value={formData.businessEmail}
          onChange={handleInputChange}
          errorMessage={errors.businessEmail}
        />
        <PhoneInput
          label="Business Phone Number"
          name="businessPhoneNumber"
          placeholder="7010203040"
          value={formData.businessPhoneNumber}
          onChange={handleInputChange}
          errorMessage={errors.businessPhoneNumber}
        />
      </div>
      <Input
        label="Street Address"
        name="streetAddress"
        placeholder="Enter your street address"
        value={formData.streetAddress}
        onChange={handleInputChange}
        errorMessage={errors.streetAddress}
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="State/Province"
          name="state"
          options={states}
          value={formData.state}
          onChange={(e) => {
            handleInputChange(e);
            handleStateChange(e.target.value);
            setFormData((prev: BusinessDetailType) => ({
              ...prev,
              state: e.target.value,
              city: "",
            }));
          }}
          disabled={!formData.countryOfIncorporation || states.length === 0}
          errorMessage={errors.state}
          placeholder="Select State"
        />
        <Select
          label="City"
          name="city"
          options={cities}
          value={formData.city}
          onChange={(e) => {
            handleInputChange(e);
            handleCityChange(e.target.value);
          }}
          disabled={
            !formData.countryOfIncorporation ||
            (!formData.state && states.length > 0) ||
            cities.length === 0
          }
          placeholder="Select City"
          errorMessage={errors.city}
        />
      </div>
      <Input
        label="Postal Code"
        name="postalCode"
        placeholder="115110"
        value={formData.postalCode}
        onChange={handleInputChange}
        errorMessage={errors.postalCode}
      />
    </div>
  );
};

export default BusinessDetailsForm;
