import type { SelectOption } from "@/components/shared/form/select";
import type { PayRunStep } from "../payruns/data";

export const setupSteps: PayRunStep[] = [
  { id: 1, label: "Team" },
  { id: 2, label: "Pay Schedule" },
  { id: 3, label: "Wallet" },
  { id: 4, label: "Tax info" },
  { id: 5, label: "Authorization" },
];

export interface TaxInfo {
  businessNumber: string;
  referenceNumber: string;
  taxForm: string;
  federalFrequency: string;
  provincialFrequency: string;
}

export const emptyTaxInfo: TaxInfo = {
  businessNumber: "",
  referenceNumber: "",
  taxForm: "",
  federalFrequency: "Monthly",
  provincialFrequency: "Monthly",
};

export const isTaxInfoComplete = (info: TaxInfo) =>
  [info.businessNumber, info.referenceNumber, info.taxForm].every(
    (value) => value.trim() !== "",
  );

export const taxPaymentFrequencyOptions: SelectOption[] = [
  { label: "Monthly", value: "Monthly" },
  { label: "Quarterly", value: "Quarterly" },
  { label: "Annually", value: "Annually" },
];
