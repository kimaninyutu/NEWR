import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { makeContractorInvoice } from "@/test/factories/contractor-invoice";
import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";
import ContractInvoiceHistory from "./contract-invoice-history";

// Requests and responses follow Hiring_API.md: "Edit an issued invoice",
// "Void an invoice, or void and reissue it" and "Invoice history".
const api = "https://api.rolla.test/test-business/hires/hire_04/invoices";

// Money as billMoney shows it. It formats with a no-break space, which
// Testing Library normalises to a plain one before matching.
const cad = (amount: string) => `CAD ${amount}`;

const ok = (data: unknown, message = "OK") =>
  HttpResponse.json({ status: "success", message, data });
const refuse = (status: number, message: string, errors?: object) =>
  HttpResponse.json(
    { status: "error", message, ...(errors && { data: { errors } }) },
    { status },
  );

// The doc's examples: invoice_06 is issued and unpaid; invoice_08 is paid.
const unpaid = makeContractorInvoice();
const paid = makeContractorInvoice({
  invoice_id: "invoice_08",
  number: "CN-2026-001-006",
  period_start: "2026-09-01",
  period_end: "2026-09-30",
  base_amount: "9000.0000",
  total: "9000.0000",
  balance_due: "9000.0000",
  status: "paid",
  display_status: "paid",
  payment: {
    status: "completed",
    failure_reason: null,
    paid_at: "2026-11-23T12:19:36.133Z",
    settled_run_id: null,
  },
});

// The replacement a reissue of `paid` returns: the 9,000 already paid is
// carried over as credit, so only what the new total adds is due. The backend
// caps the credit at the new total and keeps the rest on the contract.
const replacementOf = (total: string, balanceDue: string) =>
  makeContractorInvoice({
    invoice_id: "invoice_09",
    number: "CN-2026-001-007",
    period_start: "2026-09-01",
    period_end: "2026-09-30",
    base_amount: "9000.0000",
    total,
    credited_amount: Math.min(9000, Number(total)).toFixed(4),
    balance_due: balanceDue,
    replaces_invoice_id: "invoice_08",
    status: Number(balanceDue) ? "issued" : "paid",
    display_status: Number(balanceDue) ? "issued" : "paid",
  });

function renderHistory(invoices: ContractorInvoice[]) {
  const onChanged = vi.fn();
  const onPay = vi.fn();
  const view = renderWithProviders(
    <ContractInvoiceHistory
      invoices={invoices}
      busy={false}
      onPreview={vi.fn()}
      onDownload={vi.fn()}
      onCancel={vi.fn()}
      onPay={onPay}
      onChanged={onChanged}
    />,
    {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
    },
  );
  return { ...view, onChanged, onPay };
}

// The list also renders mobile cards that CSS hides; jsdom has no CSS, so
// open the row menu from the desktop table.
const openMenu = (user: UserEvent, invoice: ContractorInvoice) =>
  user.click(
    within(screen.getByRole("table")).getByRole("button", {
      name: `Actions for ${invoice.number}`,
    }),
  );

async function chooseAction(
  user: UserEvent,
  invoice: ContractorInvoice,
  action: string,
) {
  await openMenu(user, invoice);
  await user.click(screen.getByRole("menuitem", { name: action }));
}

async function menuActions(user: UserEvent, invoice: ContractorInvoice) {
  await openMenu(user, invoice);
  return screen.getAllByRole("menuitem").map((item) => item.textContent);
}

describe("invoice row actions", () => {
  it("offers edit and void on an unpaid invoice", async () => {
    const { user } = renderHistory([unpaid]);

    expect(await menuActions(user, unpaid)).toEqual([
      "View Invoice",
      "Download Invoice",
      "Edit Invoice",
      "Void Invoice",
      "View History",
    ]);
  });

  it("offers only void and reissue on a paid invoice", async () => {
    const { user } = renderHistory([paid]);

    expect(await menuActions(user, paid)).toEqual([
      "View Invoice",
      "Download Invoice",
      "Void and Reissue",
      "View History",
    ]);
  });
});

describe("editing an issued invoice", () => {
  // Registers the edit endpoint and records every body sent to it.
  function useEditApi(respond: () => Response) {
    const sent: unknown[] = [];
    server.use(
      http.patch(`${api}/invoice_06`, async ({ request }) => {
        sent.push(await request.json());
        return respond();
      }),
    );
    return sent;
  }

  async function submitEdit(user: UserEvent, amount: string, reason: string) {
    await chooseAction(user, unpaid, "Edit Invoice");
    const dialog = within(screen.getByRole("dialog", { name: "Edit invoice" }));
    await user.type(dialog.getByLabelText(/^New total \(CAD\)/), amount);
    await user.type(dialog.getByLabelText(/^Reason for change/), reason);
    await user.click(dialog.getByRole("button", { name: "Save changes" }));
  }

  it("sends the new total and reason, then has the contract read again", async () => {
    const sent = useEditApi(() =>
      ok(
        {
          invoice: {
            ...unpaid,
            items_amount: "900.0000",
            total: "8900.0000",
            balance_due: "8900.0000",
            version: 2,
          },
        },
        "Invoice updated.",
      ),
    );
    const { user, onChanged } = renderHistory([unpaid]);

    await submitEdit(user, "8900", "  Two more review days agreed by email. ");

    await waitFor(() => expect(onChanged).toHaveBeenCalledOnce());
    expect(sent).toEqual([
      { amount: "8900", reason: "Two more review days agreed by email." },
    ]);
    expect(
      screen.queryByRole("dialog", { name: "Edit invoice" }),
    ).not.toBeInTheDocument();
  });

  // The doc: 422 on `amount` when it equals the current total, to the cent.
  it("does not send a total that matches the current one to the cent", async () => {
    const sent = useEditApi(() => ok({ invoice: unpaid }));
    const { user, onChanged } = renderHistory([unpaid]);

    await submitEdit(user, "8000.00", "No change");

    expect(
      await screen.findByText("Enter a total different from the current one"),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
    expect(onChanged).not.toHaveBeenCalled();
  });

  // The doc gives no text for a 422 on `amount`, so the test only requires
  // the server's own message to be shown under the field, and only there.
  it("shows the server's amount error under the field", async () => {
    const message = "Server says this amount is not allowed.";
    useEditApi(() =>
      refuse(422, "Please check the highlighted fields and try again.", {
        amount: message,
      }),
    );
    const { user, onChanged } = renderHistory([unpaid]);

    await submitEdit(user, "8900", "Two more review days.");

    const dialog = within(screen.getByRole("dialog", { name: "Edit invoice" }));
    expect(await dialog.findByText(message)).toBeInTheDocument();
    expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
    expect(onChanged).not.toHaveBeenCalled();
  });

  // The doc's "Invoice already paid": a payment started in another tab.
  it("keeps the dialog open with the reason a 409 gives", async () => {
    const message =
      "Only an issued invoice with no payment started can be edited.";
    useEditApi(() => refuse(409, message));
    const { user, onChanged } = renderHistory([unpaid]);

    await submitEdit(user, "9000", "Late scope change.");

    const dialog = within(screen.getByRole("dialog", { name: "Edit invoice" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
    expect(dialog.getByRole("button", { name: "Save changes" })).toBeEnabled();
    expect(onChanged).not.toHaveBeenCalled();
  });
});

describe("voiding an invoice", () => {
  function useVoidApi(invoiceId: string, respond: () => Response) {
    const sent: unknown[] = [];
    server.use(
      http.post(`${api}/${invoiceId}/void`, async ({ request }) => {
        sent.push(await request.json());
        return respond();
      }),
    );
    return sent;
  }

  it("voids an unpaid invoice without a replacement", async () => {
    const sent = useVoidApi("invoice_06", () =>
      ok(
        {
          invoice: {
            ...unpaid,
            status: "void",
            display_status: "void",
            void_reason: "Issued to the wrong contract.",
          },
          replacement: null,
        },
        "Invoice voided.",
      ),
    );
    const { user, onChanged } = renderHistory([unpaid]);

    await chooseAction(user, unpaid, "Void Invoice");
    const form = within(screen.getByRole("dialog", { name: "Void invoice" }));
    expect(
      form.getByRole("switch", { name: "Issue a replacement invoice" }),
    ).not.toBeChecked();
    await user.type(
      form.getByLabelText(/^Reason/),
      "Issued to the wrong contract.",
    );
    await user.click(form.getByRole("button", { name: "Void invoice" }));

    const result = within(
      await screen.findByRole("dialog", { name: "Invoice voided" }),
    );
    expect(sent).toEqual([{ reason: "Issued to the wrong contract." }]);
    expect(result.getByText("CN-2026-001-005")).toBeInTheDocument();
    expect(
      result.queryByRole("button", { name: "Pay balance" }),
    ).not.toBeInTheDocument();
    // The contract is read again only once the result is dismissed.
    expect(onChanged).not.toHaveBeenCalled();
    await user.click(result.getByRole("button", { name: "Close" }));
    expect(onChanged).toHaveBeenCalledOnce();
  });

  it("asks for a reason before sending anything", async () => {
    const sent = useVoidApi("invoice_06", () => ok({}));
    const { user } = renderHistory([unpaid]);

    await chooseAction(user, unpaid, "Void Invoice");
    await user.click(screen.getByRole("button", { name: "Void invoice" }));

    expect(
      await screen.findByText("Add a reason for voiding"),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  // The doc's "Paid invoice reissued at a higher amount".
  it("reissues a paid invoice and offers to pay only the balance", async () => {
    const replacement = replacementOf("9500.0000", "500.0000");
    const sent = useVoidApi("invoice_08", () =>
      ok(
        {
          invoice: {
            ...paid,
            status: "void",
            display_status: "void",
            replaced_by_invoice_id: "invoice_09",
          },
          replacement,
        },
        "Invoice voided and replaced.",
      ),
    );
    const { user, onPay } = renderHistory([paid]);

    await chooseAction(user, paid, "Void and Reissue");
    const form = within(
      screen.getByRole("dialog", { name: "Void and reissue invoice" }),
    );
    // A paid invoice can only be voided with a replacement: no way to opt out.
    expect(form.queryByRole("switch")).not.toBeInTheDocument();
    await user.type(form.getByLabelText(/^Reason/), "Rate was wrong.");
    await user.type(form.getByLabelText(/^Replacement total/), "9500");
    await user.click(form.getByRole("button", { name: "Void and reissue" }));

    const result = within(
      await screen.findByRole("dialog", { name: "Invoice replaced" }),
    );
    expect(sent).toEqual([
      { reason: "Rate was wrong.", reissue: true, amount: "9500" },
    ]);
    expect(result.getByText("CN-2026-001-007")).toBeInTheDocument();
    expect(result.getByText(cad("9,000.00"))).toBeInTheDocument();
    expect(result.getByText(cad("500.00"))).toBeInTheDocument();

    await user.click(result.getByRole("button", { name: "Pay balance" }));
    expect(onPay).toHaveBeenCalledWith(replacement);
  });

  // The doc: a lower total leaves balance_due 0, the replacement is paid at
  // once and the extra comes off the contractor's next invoices.
  // The extra is only on the replacement's `reissued` history event.
  it("tells the business when the credit covers a lower replacement", async () => {
    useVoidApi("invoice_08", () =>
      ok({
        invoice: { ...paid, status: "void", display_status: "void" },
        replacement: replacementOf("8500.0000", "0.0000"),
      }),
    );
    server.use(
      http.get(`${api}/invoice_09/history`, () =>
        ok({
          events: [
            {
              event_id: "u2Lq9Xn4WbTz0cKeRj7m",
              action: "reissued",
              version: 1,
              changes: [
                { field: "status", before: null, after: "paid" },
                { field: "number", before: null, after: "CN-2026-001-007" },
                { field: "total", before: "9000.0000", after: "8500.0000" },
                {
                  field: "credited_amount",
                  before: "0.0000",
                  after: "8500.0000",
                },
                { field: "carried_credit", before: null, after: "500.0000" },
              ],
              reason: "Rate was lower.",
              actor: { type: "business", id: "user_03", name: "Rain Olive" },
              created_at: "2026-11-23T12:19:36.500Z",
            },
          ],
        }),
      ),
    );
    const { user } = renderHistory([paid]);

    await chooseAction(user, paid, "Void and Reissue");
    const form = within(
      screen.getByRole("dialog", { name: "Void and reissue invoice" }),
    );
    await user.type(form.getByLabelText(/^Reason/), "Rate was lower.");
    await user.type(form.getByLabelText(/^Replacement total/), "8500");
    await user.click(form.getByRole("button", { name: "Void and reissue" }));

    const result = within(
      await screen.findByRole("dialog", { name: "Invoice replaced" }),
    );
    expect(
      await result.findByText(
        `The credit covers the new total, so nothing is left to pay. The remaining ${cad("500.00")} comes off the contractor's next invoice automatically.`,
      ),
    ).toBeInTheDocument();
    expect(
      result.queryByRole("button", { name: "Pay balance" }),
    ).not.toBeInTheDocument();
  });

  // The doc: a balance above 0 but below the minimum payment is a 422 on
  // `amount`; it gives no message text, so the server's own is required.
  it("shows the server's amount error under the replacement total", async () => {
    const message = "Server says this leaves too little to pay.";
    useVoidApi("invoice_08", () =>
      refuse(422, "Please check the highlighted fields and try again.", {
        amount: message,
      }),
    );
    const { user, onChanged } = renderHistory([paid]);

    await chooseAction(user, paid, "Void and Reissue");
    const form = within(
      screen.getByRole("dialog", { name: "Void and reissue invoice" }),
    );
    await user.type(form.getByLabelText(/^Reason/), "Rate was wrong.");
    await user.type(form.getByLabelText(/^Replacement total/), "9010");
    await user.click(form.getByRole("button", { name: "Void and reissue" }));

    expect(await form.findByText(message)).toBeInTheDocument();
    expect(form.queryByRole("alert")).not.toBeInTheDocument();
    expect(onChanged).not.toHaveBeenCalled();
  });
});

describe("invoice history", () => {
  const actor = { type: "business", id: "user_03", name: "Rain Olive" };

  it("lists each change newest first with who made it and why", async () => {
    server.use(
      http.get(`${api}/invoice_06/history`, () =>
        ok({
          events: [
            {
              event_id: "hQS5rtVMbaW75hWcBl3r",
              action: "edited",
              version: 2,
              changes: [
                { after: "8900.0000", field: "total", before: "8650.0000" },
                { after: 2, field: "version", before: 1 },
              ],
              reason: "Two more review days agreed by email.",
              actor,
              created_at: "2026-11-23T12:19:35.575Z",
            },
            {
              event_id: "g0NzIVtquizdFLEeddNW",
              action: "generated",
              version: 1,
              changes: [
                { after: "issued", field: "status", before: "ready" },
                { after: "CN-2026-001-005", field: "number", before: null },
              ],
              reason: null,
              actor,
              created_at: "2026-11-23T12:19:35.180Z",
            },
          ],
        }),
      ),
    );
    const { user } = renderHistory([unpaid]);

    await chooseAction(user, unpaid, "View History");

    const dialog = within(
      screen.getByRole("dialog", { name: "History of CN-2026-001-005" }),
    );
    const [edited, generated] = await dialog.findAllByRole("listitem");
    expect(edited).toHaveTextContent("Editedv2");
    expect(edited).toHaveTextContent("by Rain Olive");
    expect(edited).toHaveTextContent("“Two more review days agreed by email.”");
    expect(edited).toHaveTextContent(
      `Total:${cad("8,650.00")} → ${cad("8,900.00")}`,
    );
    expect(generated).toHaveTextContent("Generatedv1");
    expect(generated).toHaveTextContent("Invoice number:- → CN-2026-001-005");
  });

  it("says so when the invoice has no changes yet", async () => {
    server.use(
      http.get(`${api}/invoice_06/history`, () => ok({ events: [] })),
    );
    const { user } = renderHistory([unpaid]);

    await chooseAction(user, unpaid, "View History");

    expect(await screen.findByText("No changes yet")).toBeInTheDocument();
  });
});
