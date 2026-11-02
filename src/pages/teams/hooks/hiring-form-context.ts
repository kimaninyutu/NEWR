import { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Country } from "country-state-city";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type {
  HireCountryConfiguration,
  HireMetadata,
  MetadataOption,
} from "@/utils/lib/types/hiring.types";

export const HiringMetadataContext = createContext<HireMetadata | null>(null);
export const useHiringMetadata = () => {
  const metadata = useContext(HiringMetadataContext);
  if (!metadata) throw new Error("Hiring forms require HiringFormProvider");
  return metadata;
};
export const selectOptions = (items: MetadataOption[]) =>
  items.map(({ key, label }) => ({ value: key, label }));

// Every country, not just metadata.supported_countries; the backend decides
// which ones it accepts.
export const ALL_COUNTRIES: MetadataOption[] = Country.getAllCountries().map(
  (country) => ({ key: country.isoCode, label: country.name }),
);

export function useHireCountryConfiguration(country: string) {
  const businessId = useSelector(selectBusinessId) as string;
  const [result, setResult] = useState<{
    businessId: string;
    country: string;
    data?: HireCountryConfiguration;
    error?: string;
  }>();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!businessId || !country) return;
    let cancelled = false;
    hiringService.getCountryConfiguration(country, businessId).then(
      ({ data }) => {
        if (!cancelled) setResult({ businessId, country, data: data.data });
      },
      (error) => {
        if (!cancelled)
          setResult({ businessId, country, error: getErrorMessage(error) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [businessId, country, revision]);
  const current =
    result?.country === country && result?.businessId === businessId
      ? result
      : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: !!country && !current,
    retry: () => {
      setResult(undefined);
      setRevision((value) => value + 1);
    },
  };
}
export const HireCountryContext = createContext<ReturnType<
  typeof useHireCountryConfiguration
> | null>(null);
export const useHiringCountry = () => useContext(HireCountryContext);
