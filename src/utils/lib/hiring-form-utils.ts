import { State } from "country-state-city";

export const stripCommas = (value: string) => value.replace(/,/g, "");

export const getStateName = (country: string, state?: string): string | null =>
  state
    ? (State.getStateByCodeAndCountry(state, country)?.name ?? state)
    : null;

// The API stores state/province as a plain name (see business-hires-api.md);
// the forms key selects on country-state-city's ISO code, so resuming a
// draft has to reverse that lookup back to a code the <select> recognizes.
export const reverseStateLookup = (
  country?: string | null,
  stateName?: string | null,
): string => {
  if (!country || !stateName) return "";
  return (
    State.getStatesOfCountry(country).find(
      (s) => s.name === stateName || s.isoCode === stateName,
    )?.isoCode ?? ""
  );
};

// Amounts come back as fixed-point decimal strings (e.g. "120000.5000"),
// but the form fields are free-text and shouldn't show padded zeros.
export const formatDecimalForForm = (
  value?: string | number | null,
): string => {
  if (value === null || value === undefined) return "";
  const str = String(value);
  return str.includes(".") ? str.replace(/0+$/, "").replace(/\.$/, "") : str;
};

// <input type="date"> only accepts a bare "YYYY-MM-DD" value — anything
// else (e.g. a full ISO datetime with a time/zone suffix) is silently
// rejected by the browser and leaves the field blank with no error, so
// any date coming back from the API is normalized before it reaches the
// form.
export const toDateInputValue = (value?: string | null): string => {
  if (!value) return "";
  return /^\d{4}-\d{2}-\d{2}/.exec(value)?.[0] ?? "";
};
