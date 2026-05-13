import { useState, useEffect } from "react";
import { Country, State, City } from "country-state-city";
import { ChevronDownIcon } from "./icons";

interface LocationValue {
  country: string;       // isoCode e.g. "NG"
  countryName: string;   // e.g. "Nigeria"
  state: string;         // isoCode e.g. "LA"
  stateName: string;     // e.g. "Lagos"
  city: string;          // e.g. "Ikeja"
}

interface LocationSelectorProps {
  value?: Partial<LocationValue>;
  onChange?: (location: LocationValue) => void;
  required?: boolean;
}

const SelectField = ({
  label,
  id,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-semibold text-[#363146] mb-1.5"
    >
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm appearance-none focus:outline-none focus:border-[#3C329D] bg-white transition-colors ${
          disabled
            ? "text-[#8B83A4] cursor-not-allowed bg-[#F9F9FC]"
            : "text-[#363146] cursor-pointer"
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
        <ChevronDownIcon />
      </div>
    </div>
  </div>
);

const LocationSelector = ({
  value,
  onChange,
  required,
}: LocationSelectorProps) => {
  const [selectedCountry, setSelectedCountry] = useState(
    value?.country ?? ""
  );
  const [selectedState, setSelectedState] = useState(value?.state ?? "");
  const [selectedCity, setSelectedCity] = useState(value?.city ?? "");

  const allCountries = Country.getAllCountries().map((c) => ({
    value: c.isoCode,
    label: `${c.name}`,
  }));

  const states = selectedCountry
    ? State.getStatesOfCountry(selectedCountry).map((s) => ({
        value: s.isoCode,
        label: s.name,
      }))
    : [];

  const cities = selectedCountry && selectedState
    ? City.getCitiesOfState(selectedCountry, selectedState).map((c) => ({
        value: c.name,
        label: c.name,
      }))
    : [];

  // Sync upward whenever selections change
  useEffect(() => {
    if (!onChange) return;
    const countryObj = Country.getCountryByCode(selectedCountry);
    const stateObj = selectedState
      ? State.getStateByCodeAndCountry(selectedState, selectedCountry)
      : undefined;

    onChange({
      country: selectedCountry,
      countryName: countryObj?.name ?? "",
      state: selectedState,
      stateName: stateObj?.name ?? "",
      city: selectedCity,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, selectedState, selectedCity]);

  const handleCountryChange = (isoCode: string) => {
    setSelectedCountry(isoCode);
    setSelectedState("");
    setSelectedCity("");
  };

  const handleStateChange = (isoCode: string) => {
    setSelectedState(isoCode);
    setSelectedCity("");
  };

  return (
    <>
      <SelectField
        label={`Country${required ? " *" : ""}`}
        id="location-country"
        value={selectedCountry}
        onChange={handleCountryChange}
        options={allCountries}
        placeholder="Select country"
      />

      <SelectField
        label={`State / Region${required ? " *" : ""}`}
        id="location-state"
        value={selectedState}
        onChange={handleStateChange}
        options={states}
        placeholder={
          selectedCountry
            ? states.length > 0
              ? "Select state / region"
              : "No states available"
            : "Select a country first"
        }
        disabled={!selectedCountry || states.length === 0}
      />

      <SelectField
        label={`City${required ? " *" : ""}`}
        id="location-city"
        value={selectedCity}
        onChange={setSelectedCity}
        options={cities}
        placeholder={
          selectedState
            ? cities.length > 0
              ? "Select city"
              : "No cities available"
            : "Select a state first"
        }
        disabled={!selectedState || cities.length === 0}
      />
    </>
  );
};

export default LocationSelector;
