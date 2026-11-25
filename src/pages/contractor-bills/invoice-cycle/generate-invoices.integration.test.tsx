import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { localDate } from "@/utils/lib/dates";
import { billsRoutes } from "../routes";
import GenerateInvoices, { type GeneratedState } from "./generate-invoices-page";
import type { CycleDraftInvoice } from "./invoice-cycle";

// Requests and responses follow Hiring_API.md: "Invoice cycle card",
// "Generate screen: draft invoices", "Generate screen: edit a draft",
// "Generate invoices", "Prepare the current cycle", "Backfill past periods"
// and "Regenerate drafts".
const api = "https://api.rolla.test/test-business/hires/invoice-cycle";

const ok = (data: unknown, message = "OK") =>
  HttpResponse.json({ status: "success", message, data });
const refuse = (status: number, message: string, errors?: object) =>
  HttpResponse.json(
    { status: "error", message, ...(errors && { data: { errors } }) },
    { status },
  );
const invalid = (errors: object) =>
  refuse(422, "Please check the highlighted fields and try again.", errors);

const draft = (
  overrides: Partial<CycleDraftInvoice> = {},
): CycleDraftInvoice => ({
  invoice_id: "invoice_06",
  hire_id: "hire_04",
  contract_number: "CN-2026-001",
  contractor: "Chen Design Ltd",
  period_start: "2026-11-09",
  period_end: "2026-11-22",
  amount: "8150.0000",
  currency: "CAD",
  status: "ready",
  ...overrides,
});
const chen = draft();
const okafor = draft({
  invoice_id: "invoice_10",
  hire_id: "hire_05",
  contract_number: "CN-2026-002",
  contractor: "Ade Okafor",
  amount: "4200.0000",
});
// What prepare and backfill add in the doc's examples.
const prepared = draft({
  invoice_id: "invoice_07",
  period_start: "2026-11-23",
  period_end: "2026-11-30",
  amount: "8962.5000",
});
const september = draft({
  invoice_id: "invoice_08",
  period_start: "2026-09-01",
  period_end: "2026-09-30",
  amount: "9000.0000",
});

interface CycleApi {
  drafts?: CycleDraftInvoice[];
  write?: Partial<Record<string, () => Response>>;
}

// Registers the cycle card, the draft list and every cycle write. A test
// replaces the write responses it is about; each request is recorded.
function useCycleApi({ drafts = [chen, okafor], write = {} }: CycleApi = {}) {
  const sent = {
    cycleReads: 0,
    draftReads: 0,
    writes: {} as Record<string, unknown[]>,
  };
  const record = (action: string) =>
    http.post(`${api}/${action}`, async ({ request }) => {
      (sent.writes[action] ??= []).push(await request.json());
      const respond = write[action];
      if (!respond) throw new Error(`No ${action} response for this test`);
      return respond();
    });
  server.use(
    http.get(api, () => {
      sent.cycleReads += 1;
      return ok({
        period_start: "2026-11-09",
        period_end: "2026-11-22",
        active_contractors: 1,
        generated: false,
        invoice_count: drafts.length,
      });
    }),
    http.get(`${api}/drafts`, () => {
      sent.draftReads += 1;
      return ok(drafts, "Draft invoices retrieved.");
    }),
    ...["generate", "prepare", "regenerate", "backfill"].map(record),
  );
  return sent;
}

// Stands in for the Payments tab, showing what the screen handed over.
function PaymentsTab() {
  const state = useLocation().state as GeneratedState | null;
  return <p>Payments tab: {state?.generated} generated</p>;
}

function renderGenerate() {
  return renderWithProviders(
    <Routes>
      <Route path={billsRoutes.generate} element={<GenerateInvoices />} />
      <Route path={billsRoutes.payments} element={<PaymentsTab />} />
    </Routes>,
    {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
      initialEntries: [billsRoutes.generate],
    },
  );
}

// The list also renders mobile cards that CSS hides; jsdom has no CSS, so
// work in the desktop table once the drafts have loaded.
async function draftTable() {
  await screen.findAllByRole("checkbox", { name: "Select CN-2026-001" });
  return within(screen.getByRole("table"));
}

const rowOf = async (text: string) =>
  (await draftTable()).getByText(text).closest("tr")!;

describe("generating draft invoices", { timeout: 15_000 }, () => {
  it("describes the cycle the drafts belong to", async () => {
    useCycleApi();
    renderGenerate();

    expect(
      await screen.findByText(
        "Nov 9th - Nov 22nd, 2026 · 1 contractor was active in this cycle.",
      ),
    ).toBeInTheDocument();
  });

  it("generates only the selected drafts and returns to the Payments tab", async () => {
    const sent = useCycleApi({
      write: {
        generate: () => ok({ generated: 1, invoices: [] }, "1 invoice generated."),
      },
    });
    const { user } = renderGenerate();

    const table = await draftTable();
    expect(
      screen.getByRole("button", { name: "Generate 2 invoices" }),
    ).toBeEnabled();
    await user.click(table.getByRole("checkbox", { name: "Select CN-2026-002" }));
    await user.click(screen.getByRole("button", { name: "Generate 1 invoice" }));

    expect(
      await screen.findByText("Payments tab: 1 generated"),
    ).toBeInTheDocument();
    expect(sent.writes.generate).toEqual([{ invoice_ids: ["invoice_06"] }]);
  });

  // The doc: 409 when one was already generated (a double click, or another
  // tab). The list is read again so only what is left can be generated.
  it("shows a 409 and reads the drafts again", async () => {
    const message = "Some of these invoices have already been generated.";
    const sent = useCycleApi({
      write: { generate: () => refuse(409, message) },
    });
    const { user } = renderGenerate();

    await draftTable();
    await user.click(screen.getByRole("button", { name: "Generate 2 invoices" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    await waitFor(() => expect(sent.draftReads).toBe(2));
    expect(screen.queryByText(/Payments tab/)).not.toBeInTheDocument();
  });

  it("has nothing to generate before any draft exists", async () => {
    useCycleApi({ drafts: [] });
    renderGenerate();

    expect(
      await screen.findByText("No invoices to generate"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Generate 0 invoices" }),
    ).toBeDisabled();
  });
});

describe("editing a draft", { timeout: 15_000 }, () => {
  function useEditApi(respond: () => Response) {
    const sent: unknown[] = [];
    server.use(
      http.patch(`${api}/drafts/invoice_06`, async ({ request }) => {
        sent.push(await request.json());
        return respond();
      }),
    );
    return sent;
  }

  async function openEdit(user: UserEvent) {
    const row = within(await rowOf("CN-2026-001"));
    await user.click(row.getByRole("button", { name: "Edit" }));
    return within(screen.getByRole("dialog", { name: "Edit invoice" }));
  }

  // The doc's "Corrected total".
  it("sends the correction and shows the corrected amount in the list", async () => {
    useCycleApi();
    const sent = useEditApi(() =>
      ok(draft({ amount: "8650.0000" }), "Invoice updated."),
    );
    const { user } = renderGenerate();

    const dialog = await openEdit(user);
    await user.selectOptions(dialog.getByLabelText(/^Change type/), "correction");
    await user.type(dialog.getByLabelText(/^New amount/), "8650");
    await user.type(
      dialog.getByLabelText(/^Reason for change/),
      "  Two extra review days agreed by email. ",
    );
    await user.click(
      dialog.getByRole("switch", { name: "Apply this amount to future invoices" }),
    );
    await user.click(dialog.getByRole("button", { name: "Save changes" }));

    expect(await rowOf("CAD 8,650.00")).toHaveTextContent("CN-2026-001");
    expect(
      screen.queryByRole("dialog", { name: "Edit invoice" }),
    ).not.toBeInTheDocument();
    expect(sent).toEqual([
      {
        change_type: "correction",
        currency: "CAD",
        amount: "8650",
        effective_from: "2026-11-09",
        reason: "Two extra review days agreed by email.",
        apply_to_future: false,
        agreement_file_key: null,
      },
    ]);
  });

  // The doc's "Wrong currency and amount" 422.
  it("keeps the dialog open with every reason a 422 gives", async () => {
    useCycleApi();
    useEditApi(() =>
      invalid({
        currency: "This contract is paid in CAD.",
        amount: "A raise must be more than the current amount of 8150.0000.",
      }),
    );
    const { user } = renderGenerate();

    const dialog = await openEdit(user);
    await user.type(dialog.getByLabelText(/^New amount/), "10");
    await user.type(dialog.getByLabelText(/^Reason for change/), "Rate review");
    await user.click(dialog.getByRole("button", { name: "Save changes" }));

    const alert = await dialog.findByRole("alert");
    expect(alert).toHaveTextContent("This contract is paid in CAD.");
    expect(alert).toHaveTextContent(
      "A raise must be more than the current amount of 8150.0000.",
    );
    expect(dialog.getByRole("button", { name: "Save changes" })).toBeEnabled();
    expect(within(await rowOf("CN-2026-001")).getByText("CAD 8,150.00"))
      .toBeInTheDocument();
  });
});

describe("filling the Generate screen", { timeout: 15_000 }, () => {
  // The doc's "One contractor prepared", with a skipped contractor using one of
  // the documented reasons.
  it("prepares the current cycle and lists the contractors it skipped", async () => {
    const sent = useCycleApi({
      drafts: [],
      write: {
        prepare: () =>
          ok(
            {
              prepared: 1,
              skipped: [
                {
                  hire_id: "hire_05",
                  contract_number: "CN-2026-002",
                  reason: "pending_items",
                },
              ],
              drafts: [prepared],
            },
            "1 invoice prepared.",
          ),
      },
    });
    const { user } = renderGenerate();

    await screen.findByText("No invoices to generate");
    await user.click(screen.getByRole("button", { name: "Prepare current cycle" }));
    const confirm = within(
      screen.getByRole("dialog", { name: "Prepare current cycle" }),
    );
    await user.click(confirm.getByRole("button", { name: "Prepare drafts" }));

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("1 draft invoice prepared.");
    expect(status).toHaveTextContent(
      "CN-2026-002: Has invoice items waiting for a decision",
    );
    expect(await rowOf("Nov 23 - Nov 30")).toHaveTextContent("CAD 8,962.50");
    expect(sent.writes.prepare).toEqual([{}]);
    // Preparing moves the cycle the header describes, so it is read again.
    expect(sent.cycleReads).toBe(2);
  });

  // The doc's "Second call: nothing left to prepare".
  it("says when there was nothing left to prepare", async () => {
    useCycleApi({
      drafts: [prepared],
      write: {
        prepare: () =>
          ok({ prepared: 0, skipped: [], drafts: [prepared] }, "0 invoices prepared."),
      },
    });
    const { user } = renderGenerate();

    await draftTable();
    await user.click(screen.getByRole("button", { name: "Prepare current cycle" }));
    await user.click(screen.getByRole("button", { name: "Prepare drafts" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "No current cycles were ready to prepare.",
    );
  });

  it.each([
    [1, "1 draft invoice repriced at the current rates."],
    [0, "All drafts are already at the current rates."],
  ])(
    "regenerates the drafts (%i repriced)",
    async (regenerated, message) => {
      const sent = useCycleApi({
        write: {
          regenerate: () => ok({ regenerated, drafts: [chen, okafor] }),
        },
      });
      const { user } = renderGenerate();

      await draftTable();
      await user.click(screen.getByRole("button", { name: "Regenerate drafts" }));

      expect(await screen.findByRole("status")).toHaveTextContent(message);
      expect(sent.writes.regenerate).toEqual([{}]);
    },
  );

  async function backfill(user: UserEvent, from: string, to: string) {
    await user.click(screen.getByRole("button", { name: "Bill a past period" }));
    const dialog = within(
      screen.getByRole("dialog", { name: "Bill a past period" }),
    );
    await user.type(dialog.getByLabelText(/^From/), from);
    const toField = dialog.getByLabelText(/^To/);
    await user.clear(toField);
    await user.type(toField, to);
    await user.click(dialog.getByRole("button", { name: "Create drafts" }));
    return dialog;
  }

  // The doc's "September billed".
  it("bills a past period as new drafts", async () => {
    const sent = useCycleApi({
      drafts: [prepared],
      write: {
        backfill: () =>
          ok({ created: 1, drafts: [prepared, september] }, "1 draft invoice created."),
      },
    });
    const { user } = renderGenerate();

    await draftTable();
    await backfill(user, "2026-09-01", "2026-10-31");

    expect(await screen.findByRole("status")).toHaveTextContent(
      "1 draft invoice created for past periods.",
    );
    expect(
      screen.queryByRole("dialog", { name: "Bill a past period" }),
    ).not.toBeInTheDocument();
    expect(await rowOf("Sep 1 - Sep 30")).toHaveTextContent("CAD 9,000.00");
    expect(sent.writes.backfill).toEqual([
      { from: "2026-09-01", to: "2026-10-31" },
    ]);
  });

  // The doc: sending the same range again creates nothing.
  it("says when every period in the range is already billed", async () => {
    useCycleApi({
      drafts: [september],
      write: { backfill: () => ok({ created: 0, drafts: [september] }) },
    });
    const { user } = renderGenerate();

    await draftTable();
    await backfill(user, "2026-09-01", "2026-10-31");

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Every period in that range is already billed.",
    );
  });

  // The doc's "'to' is today" 422: the day can roll over between choosing the
  // date and sending it, so the server's error is shown under the field.
  it("shows a 422 on to under the To field", async () => {
    useCycleApi({
      write: { backfill: () => invalid({ to: "to must be before today." }) },
    });
    const { user } = renderGenerate();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await draftTable();
    const dialog = await backfill(user, "2026-09-01", localDate(yesterday));

    expect(
      await dialog.findByText("to must be before today."),
    ).toBeInTheDocument();
    expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("does not send a range that ends before it starts", async () => {
    const sent = useCycleApi();
    const { user } = renderGenerate();

    await draftTable();
    await backfill(user, "2026-10-31", "2026-09-01");

    expect(
      await screen.findByText("Choose a day on or after the first day"),
    ).toBeInTheDocument();
    expect(sent.writes.backfill).toBeUndefined();
  });
});
