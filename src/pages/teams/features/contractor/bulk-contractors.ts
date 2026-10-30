import type {
  HireImportRow,
  HireMetadata,
  MetadataOption,
} from "@/utils/lib/types/hiring.types";

export type BulkContractor = HireImportRow;

// Field names map to option sets; available values and labels stay on the API.
export function importFieldOptions(
  key: string,
  metadata: HireMetadata,
): MetadataOption[] | undefined {
  switch (key) {
    case "country":
      return metadata.supported_countries;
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
