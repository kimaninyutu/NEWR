import { useState, useMemo } from "react";
import {
  Country,
  State,
  City,
  type ICountry,
  type IState,
  type ICity,
} from "country-state-city";

export const useLocation = () => {
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");

  const countries = useMemo(() => {
    return Country.getAllCountries().map((country: ICountry) => ({
      label: country.name,
      value: country.isoCode,
    }));
  }, []);

  const states = useMemo(() => {
    if (!selectedCountry) return [];
    return State.getStatesOfCountry(selectedCountry).map((state: IState) => ({
      label: state.name,
      value: state.isoCode,
    }));
  }, [selectedCountry]);

  const cities = useMemo(() => {
    if (!selectedCountry) return [];
    
    // If the country has no states, fetch cities for the whole country
    const countryStates = State.getStatesOfCountry(selectedCountry);
    if (countryStates.length === 0) {
      return City.getCitiesOfCountry(selectedCountry)?.map(
        (city: ICity) => ({
          label: city.name,
          value: city.name,
        }),
      ) || [];
    }

    if (!selectedState) return [];
    const stateCities = City.getCitiesOfState(selectedCountry, selectedState);
    // Some subdivisions (for example French departments) have no city data.
    // Keep city selection available using the country's cities in that case.
    const availableCities = stateCities.length > 0
      ? stateCities
      : City.getCitiesOfCountry(selectedCountry) || [];
    return Array.from(new Set(availableCities.map((city) => city.name))).map(
      (name) => ({
        label: name,
        value: name,
      }),
    );
  }, [selectedCountry, selectedState]);

  const handleCountryChange = (countryIsoCode: string) => {
    setSelectedCountry(countryIsoCode);
    setSelectedState("");
    setSelectedCity("");
  };

  const handleStateChange = (stateIsoCode: string) => {
    setSelectedState(stateIsoCode);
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
