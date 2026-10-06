import { useState, useMemo } from "react";
import {
  Country,
  State,
  City,
  type ICountry,
  type IState,
  type ICity,
} from "country-state-city";

type UseLocationOptions = {
  // KYB addresses go to the payment provider, which only accepts letters and a
  // few ASCII symbols: submit state names (ISO codes can be numeric, e.g. French
  // départements) and swap en dashes / curly apostrophes for "-" and "'".
  providerSafe?: boolean;
};

const toPlainName = (name: string) => name.replace(/[–—]/g, "-").replace(/[‘’]/g, "'");

export const useLocation = ({ providerSafe = false }: UseLocationOptions = {}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedStateCode, setSelectedStateCode] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");

  const toName = (name: string) => (providerSafe ? toPlainName(name) : name);

  const countries = useMemo(() => {
    return Country.getAllCountries().map((country: ICountry) => ({
      label: country.name,
      value: country.isoCode,
    }));
  }, []);

  const countryStates = useMemo(
    () => (selectedCountry ? State.getStatesOfCountry(selectedCountry) : []),
    [selectedCountry],
  );

  const states = useMemo(() => {
    return countryStates.map((state: IState) => ({
      label: state.name,
      value: providerSafe ? toPlainName(state.name) : state.isoCode,
    }));
  }, [countryStates, providerSafe]);

  const selectedState = useMemo(() => {
    if (!providerSafe) return selectedStateCode;
    const match = countryStates.find((s) => s.isoCode === selectedStateCode);
    return match ? toPlainName(match.name) : "";
  }, [countryStates, selectedStateCode, providerSafe]);

  const cities = useMemo(() => {
    if (!selectedCountry) return [];
    const toOption = (city: ICity) => ({
      label: city.name,
      value: providerSafe ? toPlainName(city.name) : city.name, // City doesn't have isoCode usually, name is best value here
    });

    // If the country has no states, fetch cities for the whole country
    if (countryStates.length === 0) {
      return City.getCitiesOfCountry(selectedCountry)?.map(toOption) || [];
    }

    if (!selectedStateCode) return [];
    const stateCities = City.getCitiesOfState(selectedCountry, selectedStateCode);
    // Some subdivisions (for example French departments) have no city data.
    // Keep city selection available using the country's cities in that case.
    const availableCities = stateCities.length > 0
      ? stateCities
      : City.getCitiesOfCountry(selectedCountry) || [];
    const seen = new Set<string>();
    return availableCities
      .filter((city) => !seen.has(city.name) && seen.add(city.name))
      .map(toOption);
  }, [selectedCountry, selectedStateCode, countryStates, providerSafe]);

  const handleCountryChange = (countryIsoCode: string) => {
    setSelectedCountry(countryIsoCode);
    setSelectedStateCode("");
    setSelectedCity("");
  };

  // Accepts a name or an ISO code so records saved with codes still resolve.
  const handleStateChange = (state: string) => {
    const match = countryStates.find((s) => s.isoCode === state || toName(s.name) === state);
    setSelectedStateCode(match?.isoCode ?? state);
    setSelectedCity("");
  };

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
  };

  return {
    countries,
    states,
    cities,
    selectedCountry,
    selectedState,
    selectedCity,
    handleCountryChange,
    handleStateChange,
    handleCityChange,
  };
};
