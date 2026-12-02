import type { SelectOption } from "@/components/shared/form/select";
import type {
  PayrollTaxCountry,
  PayrollTaxDetails,
} from "@/utils/lib/types/payroll.types";
import type { PayRunStep } from "../payruns/data";

export const setupSteps: PayRunStep[] = [
  { id: 1, label: "Team" },
  { id: 2, label: "Pay Schedule" },
  { id: 3, label: "Wallet" },
  { id: 4, label: "Tax info" },
  { id: 5, label: "Authorization" },
];

/** The step that signs the tax authorization, shown only while tax filing is on. */
export const AUTHORIZATION_STEP = 5;

export interface TaxInfo {
  country: PayrollTaxCountry | "";
  businessNumber: string;
  referenceNumber: string;
  taxForm: string;
  /** Remittance frequency keys from the payroll metadata ("monthly"). */
  federalFrequency: string;
  provincialFrequency: string;
}

export const taxInfoFromDetails = (details: PayrollTaxDetails): TaxInfo => ({
  country: details.country ?? "",
  businessNumber: details.business_number ?? "",
  referenceNumber: details.reference_number ?? "",
  taxForm: details.tax_form ?? "",
  federalFrequency: details.federal_remittance_frequency ?? "",
  provincialFrequency: details.provincial_remittance_frequency ?? "",
});

/** PUT /payroll/settings `tax_details`. Blank fields are sent as null. */
export const toTaxDetails = (info: TaxInfo): PayrollTaxDetails => {
  const value = (text: string) => text.trim() || null;
  return {
    country: info.country || null,
    business_number: value(info.businessNumber),
    reference_number: value(info.referenceNumber),
    tax_form: value(info.taxForm),
    federal_remittance_frequency: info.federalFrequency || null,
    provincial_remittance_frequency: info.provincialFrequency || null,
  };
};

/** Setup only needs the business number; the rest is optional. */
export const isTaxInfoComplete = (info: TaxInfo) => info.businessNumber.trim() !== "";

export const taxCountryOptions: SelectOption[] = [
  { label: "Canada", value: "CA" },
  { label: "United States", value: "US" },
];
