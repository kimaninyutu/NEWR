import type {
  HireImport,
  HireImportRow,
} from "@/utils/lib/types/hiring.types";

// The rows of Hiring_API.md "Upload the CSV": "Two rows, one with an invalid
// email". Row numbers count the header as row 1.
export function makeReadyImportRow(
  overrides: Partial<HireImportRow> = {},
): HireImportRow {
  return {
    row: 2,
    values: {
      email: "tunde@example.com",
      phone: "+14165550111",
      country: "CA",
      currency: "CAD",
      end_date: "",
      pay_rate: "6000",
      full_name: "Tunde Bakare",
      job_title: "Motion Designer",
      department: "",
      start_date: "2026-11-16",
      nationality: "NG",
      notice_days: "14",
      manager_name: "",
      project_name: "",
      business_name: "",
      contract_type: "fixed_rate",
      invoice_cycle: "last_day_of_month",
      pay_frequency: "monthly",
      scope_of_work: "Animate product videos",
      state_province: "Ontario",
      contractor_type: "individual",
      engagement_type: "ongoing",
      payment_due_days: "7",
      expected_completion_date: "",
    },
    errors: {},
    status: "ready",
    ready_to_invite: true,
    ...overrides,
  };
}

export function makeErrorImportRow(
  overrides: Partial<HireImportRow> = {},
): HireImportRow {
  return {
    row: 3,
    values: {
      email: "not-an-email",
      phone: "+14165550112",
      country: "CA",
      currency: "CAD",
      end_date: "",
      pay_rate: "55",
      full_name: "Lin Wei",
      job_title: "QA Contractor",
      department: "",
      start_date: "2026-11-16",
      nationality: "",
      notice_days: "",
      manager_name: "",
      project_name: "",
      business_name: "",
      contract_type: "pay_as_you_go",
      invoice_cycle: "",
      pay_frequency: "biweekly",
      scope_of_work: "",
      state_province: "",
      contractor_type: "individual",
      engagement_type: "ongoing",
      payment_due_days: "",
      expected_completion_date: "",
    },
    errors: { email: "email must be a valid email address." },
    status: "has_error",
    ready_to_invite: false,
    ...overrides,
  };
}

// The import the upload returns, with counts taken from its rows.
export function makeHireImport(
  rows: HireImportRow[] = [makeReadyImportRow(), makeErrorImportRow()],
  overrides: Partial<HireImport> = {},
): HireImport {
  const ready = rows.filter((row) => row.status === "ready");
  return {
    import_id: "import_01",
    status: "review",
    file_name: "contractors.csv",
    counts: {
      total: rows.length,
      ready: ready.length,
      errors: rows.length - ready.length,
      ready_to_invite: rows.filter((row) => row.ready_to_invite).length,
    },
    agreement: null,
    rows,
    hire_ids: [],
    committed_at: null,
    created_at: "2026-11-23T12:19:20.148Z",
    updated_at: "2026-11-23T12:19:20.148Z",
    ...overrides,
  };
}
