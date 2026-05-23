import { Country, State, City } from "country-state-city";
import { useMemo } from "react";

export interface LocationOption {
  label: string;
  value: string;
  isoCode?: string; // Helpful for states/countries
}

export const useGetLocation = () => {
  // 1. Get all countries
  const getCountries = useMemo(() => {
    return Country.getAllCountries().map((country) => ({
      label: country.name,
      value: country.isoCode, // We use isoCode as the value to fetch states later
      isoCode: country.isoCode,
    }));
  }, []);

  // 2. Get states for a specific country
  const getStates = (countryCode: string): LocationOption[] => {
    if (!countryCode) return [];
    return State.getStatesOfCountry(countryCode).map((state) => ({
      label: state.name,
      value: state.isoCode,
      isoCode: state.isoCode,
    }));
  };

  // 3. Get cities for a specific state and country
  const getCities = (countryCode: string, stateCode: string): LocationOption[] => {
    if (!countryCode || !stateCode) return [];
    return City.getCitiesOfState(countryCode, stateCode).map((city) => ({
      label: city.name,
      value: city.name, // Cities usually don't have isoCodes, name is fine
    }));
  };

  return {
    countries: getCountries,
    getStates,
    getCities,
  };
};
