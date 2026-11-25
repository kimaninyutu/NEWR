import { describe, expect, it } from "vitest";
import { makeHireMetadata } from "@/test/factories/hire";
import {
  makeErrorImportRow,
  makeReadyImportRow,
} from "@/test/factories/hire-import";
import {
  formatImportError,
  importBlockedMessage,
  importProblem,
  importRowName,
} from "./bulk-contractors";

// Rows and messages follow Hiring_API.md "Upload the CSV"; column labels and
// countries come from "Metadata for the forms".
const metadata = makeHireMetadata();
const linWei = makeErrorImportRow();
const withValues = (values: Record<string, string>) =>
  makeErrorImportRow({ values: { ...linWei.values, ...values } });

describe("importRowName", () => {
  it("names a row by its contractor", () => {
    expect(importRowName(linWei)).toBe("Lin Wei");
  });
  it("falls back to the row number when the name is blank", () => {
    expect(importRowName(withValues({ full_name: "  " }))).toBe("Row 3");
  });
});

describe("importProblem", () => {
  it("is empty for a ready row", () => {
    expect(importProblem(makeReadyImportRow(), metadata)).toBe("");
  });

  it("names the column and the server's reason", () => {
    expect(importProblem(linWei, metadata)).toBe(
      "Email: email must be a valid email address.",
    );
  });

  it("says a column is missing when its cell is empty", () => {
    expect(
      importProblem(
        makeErrorImportRow({
          values: { ...linWei.values, currency: "" },
          errors: { "compensation.currency": "currency is required." },
        }),
        metadata,
      ),
    ).toBe("Currency missing");
  });

  it("counts the problems after the first", () => {
    expect(
      importProblem(
        makeErrorImportRow({
          errors: {
            email: "email must be a valid email address.",
            phone: "phone must be a valid E.164 phone number.",
            invoice_cycle: "invoice_cycle is required.",
          },
        }),
        metadata,
      ),
    ).toBe("Email: email must be a valid email address. (+2 more)");
  });
});

describe("formatImportError", () => {
  const countryError = "country must be a valid ISO 3166-1 alpha-2 code.";

  it("suggests the country code for a country written out in full", () => {
    expect(
      formatImportError("country", countryError, withValues({ country: "Canada" }), metadata),
    ).toBe("Use CA instead of Canada.");
  });

  it("asks for a 2-letter code when the country is not recognised", () => {
    expect(
      formatImportError("country", countryError, withValues({ country: "Atlantis" }), metadata),
    ).toBe("Use the 2-letter country code instead of the full country name.");
  });

  it("names the work country in a phone number error", () => {
    expect(
      formatImportError(
        "phone",
        "phone must be a valid E.164 phone number.",
        linWei,
        metadata,
      ),
    ).toBe(
      "Enter a valid phone number for Canada, including its country calling code.",
    );
  });

  it("explains the contract types", () => {
    expect(
      formatImportError(
        "compensation.contract_type",
        "contract_type must be one of: fixed_rate, pay_as_you_go.",
        linWei,
        metadata,
      ),
    ).toBe(
      'Use "fixed_rate" for a fixed amount per pay period, or "pay_as_you_go" for hourly work.',
    );
  });

  it("lists the allowed values of any other choice", () => {
    expect(
      formatImportError(
        "compensation.pay_frequency",
        "pay_frequency must be one of: weekly, biweekly, semimonthly, monthly",
        linWei,
        metadata,
      ),
    ).toBe("Choose one of: weekly, biweekly, semimonthly, monthly.");
  });

  it("keeps any other message as the server wrote it", () => {
    expect(
      formatImportError("email", "email must be a valid email address.", linWei, metadata),
    ).toBe("email must be a valid email address.");
  });
});

// The doc: rows are re-checked at commit (duplicate emails), so an upload can
// stop on rows that were fine at review.
describe("importBlockedMessage", () => {
  const duplicate = makeErrorImportRow({
    errors: { email: "A hire with this email already exists." },
  });

  it("names the one blocked row and what is wrong with it", () => {
    expect(
      importBlockedMessage([makeReadyImportRow(), duplicate], metadata),
    ).toBe(
      "Lin Wei: Email: A hire with this email already exists. Fix or exclude this row before continuing.",
    );
  });

  it("lists every blocked row by name", () => {
    expect(
      importBlockedMessage(
        [
          duplicate,
          makeReadyImportRow({
            status: "has_error",
            values: { ...makeReadyImportRow().values, full_name: "" },
            errors: { email: "A hire with this email already exists." },
          }),
        ],
        metadata,
      ),
    ).toBe(
      "Lin Wei, Row 2 need attention. Fix or exclude these rows before continuing.",
    );
  });
});
