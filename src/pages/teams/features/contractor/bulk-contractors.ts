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
    case "nationality":
      return metadata.contractor_countries;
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

// Error keys may be nested ("compensation.currency"); find the CSV column
// each one belongs to.
export function importColumnKey(
  errorKey: string,
  metadata: HireMetadata,
): string | undefined {
  return (
    metadata.import_columns.find((column) => column.key === errorKey) ??
    metadata.import_columns.find((column) =>
      errorKey.endsWith(`.${column.key}`),
    )
  )?.key;
}

// The columns to correct for a row, in template order. Empty when an error
// can't be tied to a column, so the caller falls back to the full editor.
export function importErrorColumns(
  row: BulkContractor,
  metadata: HireMetadata,
): string[] {
  const keys = Object.keys(row.errors).map((key) =>
    importColumnKey(key, metadata),
  );
  if (!keys.length || keys.some((key) => !key)) return [];
  return metadata.import_columns
    .map((column) => column.key)
    .filter((key) => keys.includes(key));
}

export function importColumnLabel(key: string, metadata: HireMetadata) {
  const column = importColumnKey(key, metadata);
  return (
    metadata.import_columns.find((item) => item.key === column)?.label ??
    key.replaceAll(".", " ")
  );
}

// Turn an API validation message into what to change in the CSV cell.
export function formatImportError(
  field: string,
  message: string,
  row: BulkContractor,
  metadata: HireMetadata,
): string {
  const valueKey = field.includes(".") ? field.split(".").at(-1) : field;
  const value = String(row.values[valueKey ?? field] ?? "");

  if (/must be a valid ISO 3166-1 alpha-2 code/i.test(message)) {
    const country = metadata.contractor_countries.find(
      (option) => option.label.toLowerCase() === value.toLowerCase(),
    );
    return country
      ? `Use ${country.key} instead of ${value}.`
      : "Use the 2-letter country code instead of the full country name.";
  }

  if (/valid E\.164 phone number/i.test(message)) {
    const countryName = metadata.contractor_countries.find(
      (option) => option.key === row.values.country,
    )?.label;
    return countryName
      ? `Enter a valid phone number for ${countryName}, including its country calling code.`
      : "Enter a valid phone number, including its country calling code.";
  }

  if (/contract_type.*must be one of/i.test(message)) {
    return 'Use "fixed_rate" for a fixed amount per pay period, or "pay_as_you_go" for hourly work.';
  }

  if (/invoice_cycle.*must be one of/i.test(message)) {
    return 'Invoice cycle is when invoices are issued, not when payment is due. Use "last_day_of_month", "15th_of_month", "weekly", or "biweekly".';
  }

  if (/engagement_type.*must be one of/i.test(message)) {
    return 'Use "fixed_term" for a set end date, "ongoing" for work with no end date, or "project_based".';
  }

  const options = message.match(/must be one of:\s*(.+)\.?$/i)?.[1];
  if (options) {
    return `Choose one of: ${options.replaceAll("_", " ")}.`;
  }

  return message;
}

// The CSV's pay_rate is per pay_frequency period, not per month.
export const PAY_RATE_HINT =
  "Pay rate is the amount per pay period: a semimonthly 8000 means 8000 per half-month.";

// How the review screen names a field inside a sentence ("needs a currency").
const FIELD_NOUNS: Record<string, string> = {
  full_name: "full name",
  email: "email address",
  phone: "phone number",
  country: "work country",
  pay_rate: "pay amount",
  pay_frequency: "pay basis",
};
export function importFieldNoun(key: string, metadata: HireMetadata) {
  return FIELD_NOUNS[key] ?? importColumnLabel(key, metadata).toLowerCase();
}

// What one row needs, for the banner and the Status column. `field` is set
// when a single CSV column is at fault.
export function importRowNeed(row: BulkContractor, metadata: HireMetadata) {
  const columns = importErrorColumns(row, metadata);
  const field = columns.length === 1 ? columns[0] : undefined;
  return {
    field,
    noun: field && importFieldNoun(field, metadata),
    missing: !!field && !String(row.values[field] ?? "").trim(),
    choose: !!field && !!importFieldOptions(field, metadata),
  };
}

// A short reason for the Problem column, e.g. "Currency missing".
export function importProblem(row: BulkContractor, metadata: HireMetadata) {
  const errors = Object.entries(row.errors);
  if (!errors.length) return "";
  const [field, message] = errors[0];
  const valueKey = importColumnKey(field, metadata) ?? field;
  const label = importColumnLabel(field, metadata);
  const first = !String(row.values[valueKey] ?? "").trim()
    ? `${label} missing`
    : `${label}: ${formatImportError(field, message, row, metadata)}`;
  return errors.length > 1 ? `${first} (+${errors.length - 1} more)` : first;
}

export const importRowName = (row: BulkContractor) =>
  row.values.full_name?.trim() || `Row ${row.row}`;

// Why the upload stopped when rows gained errors after review, e.g. a
// duplicate email the server only finds once the excluded rows are gone.
export function importBlockedMessage(
  rows: BulkContractor[],
  metadata: HireMetadata,
) {
  const blocked = rows.filter((row) => row.status === "has_error");
  if (blocked.length === 1)
    return `${importRowName(blocked[0])}: ${importProblem(blocked[0], metadata).replace(/\.$/, "")}. Fix or exclude this row before continuing.`;
  return `${blocked.map(importRowName).join(", ")} need attention. Fix or exclude these rows before continuing.`;
}

// Rows left out of the import stay in the browser until the contractors are
// created, so they can be restored. localStorage, not sessionStorage, so they
// survive new tabs and restarts on this device; they're cleared on commit,
// cancel and discard. Other devices don't see them: the API has nowhere to
// keep exclusions yet. Storage can be blocked or cleared.
const excludedKey = (importId: string) => `bulk-import-excluded:${importId}`;
export function readExcludedRows(importId: string): number[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(excludedKey(importId)) ?? "[]",
    );
    return Array.isArray(saved) ? saved.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}
export function writeExcludedRows(importId: string, rows: number[]) {
  try {
    if (rows.length)
      localStorage.setItem(excludedKey(importId), JSON.stringify(rows));
    else localStorage.removeItem(excludedKey(importId));
  } catch {
    /* Exclusions then last until the page reloads. */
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
