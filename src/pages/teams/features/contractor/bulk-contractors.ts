import { Country, State } from "country-state-city";
import {
  contractorPersonalDetailsSchema,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import { parseCsv } from "./bulk-csv";

export type BulkContractor = Pick<
  ContractorFullType,
  "full_name" | "email" | "phone" | "nationality" | "country" | "state"
> & { id: string };
export const personalFields = [
  "full_name",
  "email",
  "phone",
  "nationality",
  "country",
  "state",
] as const;
const headers: Record<string, (typeof personalFields)[number]> = {
  fullname: "full_name",
  email: "email",
  emailaddress: "email",
  phone: "phone",
  phonenumber: "phone",
  nationality: "nationality",
  country: "country",
  countryofresidence: "country",
  state: "state",
  stateprovince: "state",
};
const normalize = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");
const countryCode = (text: string) =>
  Country.getAllCountries().find(
    (country) =>
      country.isoCode.toLowerCase() === text.toLowerCase() ||
      country.name.toLowerCase() === text.toLowerCase(),
  )?.isoCode ?? text;

export function readContractors(csv: string): BulkContractor[] {
  const [header, ...rows] = parseCsv(csv);
  const columns = header.map((value) =>
    Object.hasOwn(headers, normalize(value))
      ? headers[normalize(value)]
      : undefined,
  );
  if (
    !columns.includes("full_name") ||
    !columns.includes("email") ||
    !columns.includes("phone")
  )
    throw new Error(
      "The CSV must contain Full Name, Email, and Phone Number columns.",
    );
  const recognized = columns.filter(Boolean);
  if (new Set(recognized).size !== recognized.length)
    throw new Error("The CSV contains duplicate contractor columns.");
  return rows.map((cells, index) => {
    const row: BulkContractor = {
      id: String(index),
      full_name: "",
      email: "",
      phone: "",
      nationality: "",
      country: "",
      state: "",
    };
    columns.forEach((field, column) => {
      if (field) row[field] = cells[column];
    });
    row.country = countryCode(row.country);
    row.nationality = countryCode(row.nationality ?? "");
    row.state =
      State.getStatesOfCountry(row.country).find(
        (state) =>
          state.name.toLowerCase() === row.state?.toLowerCase() ||
          state.isoCode.toLowerCase() === row.state?.toLowerCase(),
      )?.isoCode ?? row.state;
    return row;
  });
}

export function contractorErrors(row: BulkContractor, rows: BulkContractor[]) {
  const parsed = contractorPersonalDetailsSchema.safeParse(row);
  const errors = new Map<string, string>();
  if (!parsed.success)
    parsed.error.issues.forEach((issue) =>
      errors.set(String(issue.path[0]), issue.message),
    );
  if (row.country && !Country.getCountryByCode(row.country))
    errors.set("country", "Select a valid country of residence");
  if (row.nationality && !Country.getCountryByCode(row.nationality))
    errors.set("nationality", "Select a valid nationality");
  const states = State.getStatesOfCountry(row.country);
  if (
    row.state &&
    states.length &&
    !states.some((state) => state.isoCode === row.state)
  )
    errors.set("state", "Select a valid state or province");
  if (
    row.email &&
    rows.some(
      (other) =>
        other.id !== row.id &&
        other.email.trim().toLowerCase() === row.email.trim().toLowerCase(),
    )
  )
    errors.set("email", "This email occurs more than once in the CSV");
  return errors;
}

export function downloadContractorTemplate() {
  const blob = new Blob(
    [
      "Full Name,Email,Phone Number,Nationality,Country of Residence,State/Province\r\n",
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "contractors-template.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
