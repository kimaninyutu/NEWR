import Input from "@/components/shared/form/input";
import PhoneInput from "@/components/shared/form/phone-input";
import Select from "@/components/shared/form/select";
import { useLocation } from "@/hooks/use-location";

const BusinessDetailsForm = () => {
  const {
    countries,
    states,
    cities,
    selectedCountry,
    selectedState,
    selectedCity,
    handleCountryChange,
    handleStateChange,
    handleCityChange,
  } = useLocation();

  return (
    <div className="mb-8 space-y-5">
      <Input
        label="Business Name"
        name="businessName"
        placeholder="Dunder Mifflin"
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Registration Number"
          name="registrationNumber"
          placeholder="RC123456"
        />
        <Input
          label="Trading Name (optional)"
          name="tradingName"
          placeholder="Dunder Mifflin Inc."
          optional={true}
        />
        <Select
          label="Country of Incorporation"
          name="countryOfIncorporation"
          options={countries}
          value={selectedCountry}
          onChange={(e) => handleCountryChange(e.target.value)}
          placeholder="Select Country"
        />
        <Select
          label="Country of Operation"
          name="countryOfOperation"
          options={countries}
          placeholder="Select Country"
        />
        <Input
          label="Business Email"
          name="businessEmail"
          placeholder="info@dundermifflin.com"
          type="email"
        />
        <PhoneInput
          label="Business Phone Number"
          name="businessPhoneNumber"
          placeholder="7010203040"
        />
      </div>
      <Input
        label="Street Address"
        name="streetAddress"
        placeholder="Enter your street address"
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="State/Province"
          name="state"
          options={states}
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          disabled={!selectedCountry || states.length === 0}
          placeholder="Select State/Province"
        />
        <Select
          label="City"
          name="city"
          options={cities}
          value={selectedCity}
          onChange={(e) => handleCityChange(e.target.value)}
          disabled={
            !selectedCountry ||
            (!selectedState && states.length > 0) ||
            cities.length === 0
          }
          placeholder="Select City"
        />
      </div>
      <Input label="Postal Code" name="postalCode" placeholder="115110" />
    </div>
  );
};

export default BusinessDetailsForm;
