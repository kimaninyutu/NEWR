import type {
  HireImportRow,
  HireMetadata,
  MetadataOption,
} from "@/utils/lib/types/hiring.types";
import { ALL_COUNTRIES } from "../../hooks/hiring-form-context";

export type BulkContractor = HireImportRow;

// Field names map to option sets; available values and labels stay on the API.
export function importFieldOptions(
  key: string,
  metadata: HireMetadata,
): MetadataOption[] | undefined {
  switch (key) {
    case "country":
    case "nationality":
      return ALL_COUNTRIES;
    case "contractor_type":
      return metadata.contractor_types;
    case "engagement_type":
      return metadata.engagement_types;
    case "contract_type":
      return metadata.contract_types;
    case "currency":
      return metadata.currencies;
    case "pay_frequency":
      return metadata.pay_frequencies;
    case "invoice_cycle":
      return metadata.invoice_cycles;
  }
}

// CSV cells may hold an option's label ("Nigeria", "fixed rate") instead of
// its key; swap in the key so the editor shows it selected and saves what the
// API expects. Unmatched values are left as typed.
export function normalizeImportValues(
  values: Record<string, string>,
  metadata: HireMetadata,
): Record<string, string> {
  const normalized = { ...values };
  for (const [key, raw] of Object.entries(values)) {
    const options = importFieldOptions(key, metadata);
    const value = raw?.trim().toLowerCase();
    if (!options || !value) continue;
    const match = options.find(
      (option) =>
        option.key.toLowerCase() === value ||
        option.label.toLowerCase() === value,
    );
    if (match) normalized[key] = match.key;
  }
  return normalized;
}
