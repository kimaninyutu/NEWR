import { Country } from "country-state-city";
import { isValidPhone } from "@/utils/lib/form-validation/employee-company-validation";
import type {
  HireMetadata,
  MetadataOption,
  HireDraftInput,
  HireDocumentInput,
} from "@/utils/lib/types/hiring.types";
import { parseCsv } from "./bulk-csv";

export type BulkContractor = Record<string, string> & { id: string };
const normalize = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");

// Map CSV fields to their metadata option sets, without copying option values.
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

export function readContractors(
  csv: string,
  metadata: HireMetadata,
): BulkContractor[] {
  const [header, ...rows] = parseCsv(csv);
  const columns = header.map((value) =>
    metadata.import_columns.find(
      (column) =>
        normalize(column.key) === normalize(value) ||
        normalize(column.label) === normalize(value),
    ),
  );
  const unknown = header.filter((_, index) => !columns[index]);
  if (unknown.length)
    throw new Error(`Unsupported CSV columns: ${unknown.join(", ")}`);
  const missing = metadata.import_columns.filter(
    (column) =>
      column.required && !columns.some((item) => item?.key === column.key),
  );
  if (missing.length)
    throw new Error(
      `Missing required CSV columns: ${missing.map((item) => item.label).join(", ")}`,
    );
  const keys = columns.map((column) => column!.key);
  if (new Set(keys).size !== keys.length)
    throw new Error("The CSV contains duplicate contractor columns.");
  if (rows.length > metadata.import_max_rows)
    throw new Error(`Upload at most ${metadata.import_max_rows} contractors.`);
  return rows.map((cells, index) => {
    const row: BulkContractor = Object.fromEntries(
      metadata.import_columns.map((column) => [column.key, ""]),
    ) as BulkContractor;
    columns.forEach((column, cell) => {
      row[column!.key] = cells[cell];
    });
    row.id = String(index);
    for (const key of ["country", "nationality"]) {
      if (row[key])
        row[key] =
          Country.getAllCountries().find(
            (country) =>
              country.isoCode.toLowerCase() === row[key].toLowerCase() ||
              country.name.toLowerCase() === row[key].toLowerCase(),
          )?.isoCode ?? row[key];
    }
    return row;
  });
}

export function contractorErrors(
  row: BulkContractor,
  rows: BulkContractor[],
  metadata: HireMetadata,
) {
  const errors = new Map<string, string>();
  for (const column of metadata.import_columns) {
    const value = row[column.key]?.trim();
    if (column.required && !value)
      errors.set(column.key, `${column.label} is required`);
    const options = importFieldOptions(column.key, metadata);
    if (value && options && !options.some((option) => option.key === value))
      errors.set(
        column.key,
        `Select a supported ${column.label.toLowerCase()}`,
      );
  }
  if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email))
    errors.set("email", "Enter a valid email address");
  if (row.phone && !isValidPhone(row.phone))
    errors.set("phone", "Enter a valid phone number");
  if (row.contractor_type === "business" && !row.business_name?.trim())
    errors.set("business_name", "Business name is required");
  if (
    row.email &&
    rows.some(
      (other) =>
        other.id !== row.id &&
        other.email?.trim().toLowerCase() === row.email.trim().toLowerCase(),
    )
  )
    errors.set("email", "This email occurs more than once in the CSV");
  return errors;
}

export function downloadContractorTemplate(metadata: HireMetadata) {
  const csv =
    metadata.import_columns
      .map((column) => `"${column.key.replace(/"/g, '""')}"`)
      .join(",") + "\r\n";
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "contractors-template.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The CSV schema comes from metadata; this maps its documented transport names
// to the nested hire payload used by the existing draft-saving flow.
export function buildBulkDraft(
  row: BulkContractor,
  agreement: "standard" | "upload",
  documents: HireDocumentInput[],
): HireDraftInput {
  return {
    worker_type: "contractor",
    contractor_type: row.contractor_type as "individual" | "business",
    business_name: row.business_name || undefined,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    country: row.country,
    nationality: row.nationality || undefined,
    state_province: row.state_province || undefined,
    job_title: row.job_title || undefined,
    department: row.department || undefined,
    manager_name: row.manager_name || undefined,
    job_description: row.scope_of_work || undefined,
    engagement_type: (row.engagement_type ||
      undefined) as HireDraftInput["engagement_type"],
    start_date: row.start_date || undefined,
    end_date: row.end_date || undefined,
    project_name: row.project_name || undefined,
    expected_completion_date: row.expected_completion_date || undefined,
    agreement_type: agreement === "standard" ? "rolla_standard" : "upload",
    compensation: {
      amount: row.pay_rate || undefined,
      currency: row.currency || undefined,
      pay_frequency: row.pay_frequency || undefined,
      contract_type: (row.contract_type || undefined) as
        "fixed_rate" | "pay_as_you_go" | undefined,
      termination_notice_days: row.notice_days
        ? Number(row.notice_days)
        : undefined,
      payment_terms: {
        invoice_cycle: row.invoice_cycle || undefined,
        payment_due_days: row.payment_due_days
          ? Number(row.payment_due_days)
          : undefined,
      },
    },
    documents,
  };
}
