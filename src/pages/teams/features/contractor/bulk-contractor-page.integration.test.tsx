import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { makeHire, makeHireMetadata } from "@/test/factories/hire";
import {
  makeErrorImportRow,
  makeHireImport,
  makeReadyImportRow,
} from "@/test/factories/hire-import";
import type {
  HireImport,
  HireImportRow,
  HireImportSkippedRow,
} from "@/utils/lib/types/hiring.types";
import { PAY_RATE_HINT } from "./bulk-contractors";
import BulkContractorPage from "./bulk-contractor-page";

// Requests and responses follow Hiring_API.md "Bulk contractor import":
// "Upload the CSV", "Get an import" and "Create the contractors".
const imports = "https://api.rolla.test/test-business/hires/imports";

const ok = (data: unknown, status = 200) =>
  HttpResponse.json({ status: "success", message: "OK", data }, { status });

const tunde = makeReadyImportRow();
const linWei = makeErrorImportRow();
const ama = makeReadyImportRow({
  row: 4,
  values: {
    ...tunde.values,
    full_name: "Ama Mensah",
    email: "ama@example.com",
  },
});

// Plays the import API: the upload creates the import, excluded rows are
// deleted from it, and every read returns it as it stands. `recheck` stands
// in for the server checking the rows again on a read, as the doc says it
// does at commit (duplicate emails).
function useImportApi({
  rows = [tunde, linWei],
  recheck = (current: HireImport) => current,
  skipped = [],
}: {
  rows?: HireImportRow[];
  recheck?: (current: HireImport) => HireImport;
  skipped?: HireImportSkippedRow[];
} = {}) {
  let current = makeHireImport(rows);
  const sent = { removed: [] as number[], commits: [] as unknown[] };
  server.use(
    http.get("https://api.rolla.test/test-business/hires/metadata", () =>
      ok(makeHireMetadata()),
    ),
    http.post(imports, () => ok({ import: current }, 201)),
    http.get(`${imports}/import_01`, () => {
      current = recheck(current);
      return ok({ import: current });
    }),
    http.delete(`${imports}/import_01/rows/:row`, ({ params }) => {
      const row = Number(params.row);
      sent.removed.push(row);
      current = makeHireImport(current.rows.filter((item) => item.row !== row));
      return ok({ import: current });
    }),
    http.post(`${imports}/import_01/commit`, async ({ request }) => {
      sent.commits.push(await request.json());
      const created = current.rows.filter(
        (row) => !skipped.some((skip) => skip.row === row.row),
      );
      const hires = created.map((row, index) =>
        makeHire({
          hire_id: `hire_1${index}`,
          full_name: row.values.full_name,
          status: "submitted",
        }),
      );
      current = {
        ...current,
        status: "committed",
        hire_ids: hires.map((hire) => hire.hire_id),
        committed_at: "2026-11-23T12:19:30.000Z",
      };
      // invite: false, so invitations is null.
      return ok({ import: current, hires, invitations: null, skipped });
    }),
  );
  return sent;
}

function renderImport() {
  return renderWithProviders(<BulkContractorPage />, {
    preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
    initialEntries: ["/team/onboarding/contractors/import"],
  });
}

// Uploads the CSV and continues without the rows that have problems.
async function reachAgreement(user: UserEvent) {
  await screen.findByRole("heading", { name: "Import Contractors" });
  // The CSV picker has no accessible label, so it is found by its type.
  await user.upload(
    document.querySelector<HTMLInputElement>("input[type=file]")!,
    new File(["full_name,email\n"], "contractors.csv", { type: "text/csv" }),
  );
  await user.click(screen.getByRole("button", { name: "Continue" }));
  await screen.findByRole("heading", { name: "Check your rows" });
  await user.click(screen.getByRole("button", { name: /^Continue with \d+ rows?$/ }));
  await screen.findByRole("heading", { name: "Agreement" });
}

// Signs the standard agreement with a typed signature, then uploads the
// contractors without inviting them.
async function signAndUpload(user: UserEvent) {
  await user.click(screen.getByRole("button", { name: /^Rolla Standard/ }));
  await user.click(screen.getByRole("radio", { name: "Typed" }));
  await user.type(screen.getByLabelText(/^Full Name/), "Rain Olive");
  await user.type(screen.getByLabelText(/^Position Held/), "Head of HR");
  await user.type(
    screen.getByRole("textbox", { name: "Type your signature" }),
    "Rain Olive",
  );
  await user.click(screen.getByRole("checkbox", { name: /authorized to sign/ }));
  await user.click(
    screen.getByRole("button", { name: "Agree and Sign Document" }),
  );
  await user.click(
    await screen.findByRole("button", { name: "Upload Contractors" }),
  );
  const confirm = within(
    screen.getByRole("dialog", { name: "Confirm Contractor Upload" }),
  );
  await user.click(confirm.getByRole("button", { name: "Upload, send later" }));
}

const uploaded = () =>
  screen.findByRole("heading", { name: "Contractors Uploaded" });

describe("importing contractors from a CSV", { timeout: 15_000 }, () => {
  // The doc's template note: pay_rate is the amount per pay_frequency period.
  it("explains the pay rate column before the upload", async () => {
    useImportApi();
    renderImport();

    expect(await screen.findByText(PAY_RATE_HINT)).toBeInTheDocument();
  });

  it("creates the ready contractors without the row left out", async () => {
    const sent = useImportApi();
    const { user } = renderImport();

    await reachAgreement(user);
    await signAndUpload(user);

    await uploaded();
    expect(sent.removed).toEqual([3]);
    expect(sent.commits).toEqual([
      {
        agreement: {
          type: "rolla_standard",
          contract_name: null,
          special_clause: null,
          document: null,
        },
        signature: {
          signer_name: "Rain Olive",
          signer_title: "Head of HR",
          authorized: true,
          signature_type: "typed",
          typed_signature: "Rain Olive",
        },
        invite: false,
      },
    ]);
    // Nothing was skipped, so nothing is listed as not created.
    expect(screen.queryByText(/not created/)).not.toBeInTheDocument();
  });

  // The doc: skipped lists rows the commit did not create. It gives no
  // example reason, so the test uses its own.
  it.each([
    [
      [{ row: 4, reason: "A hire with this email already exists." }],
      "1 row was not created:",
    ],
    [
      [
        { row: 2, reason: "A hire with this email already exists." },
        { row: 4, reason: "A hire with this email already exists." },
      ],
      "2 rows were not created:",
    ],
  ])("lists the rows the commit did not create (%#)", async (skipped, heading) => {
    useImportApi({ rows: [tunde, linWei, ama], skipped });
    const { user } = renderImport();

    await reachAgreement(user);
    await signAndUpload(user);

    await uploaded();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent(heading);
    expect(within(status).getAllByRole("listitem").map((item) => item.textContent)).toEqual(
      skipped.map(({ row, reason }) => `Row ${row}: ${reason}`),
    );
  });

  // The doc: rows are re-checked against the business's hires on every read
  // and at commit, so a row that was fine at review can come back with a
  // duplicate email once the upload starts.
  it("stops the upload and names the row that now has a problem", async () => {
    const sent = useImportApi({
      recheck: (current) =>
        makeHireImport(
          current.rows.map((row) =>
            row.row === 2
              ? {
                  ...row,
                  status: "has_error",
                  ready_to_invite: false,
                  errors: { email: "A hire with this email already exists." },
                }
              : row,
          ),
        ),
    });
    const { user } = renderImport();

    await reachAgreement(user);
    await signAndUpload(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Tunde Bakare: Email: A hire with this email already exists. Fix or exclude this row before continuing.",
    );
    expect(
      screen.getByRole("heading", { name: "Check your rows" }),
    ).toBeInTheDocument();
    expect(sent.commits).toHaveLength(0);
  });
});
