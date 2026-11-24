import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { makeContractorInvoice } from "@/test/factories/contractor-invoice";
import { makeHire, makeHireMetadata } from "@/test/factories/hire";
import type {
  ContractorDetail,
  ContractorInvoice,
  ContractorItem,
} from "@/utils/lib/types/contractor-bills.types";
import { billContractPath, billsRoutes } from "../routes";
import BillContractDetails from "./contract-details-page";

// Requests and responses follow Hiring_API.md: "Contract page", "Adjust
// invoice / add task (business)", "Remove an item (business)", "Business:
// approve or reject an item", "One-off payment", "Cancel a one-off invoice"
// and "Finalize invoice and pay". The rate pencil follows "Get a hire",
// "Metadata for the forms" and "Edit a hire".
const hires = "https://api.rolla.test/test-business/hires";
const hire = `${hires}/hire_04`;

// Money as billMoney shows it. It formats with a no-break space, which
// Testing Library normalises to a plain one before matching.
const cad = (amount: string) => `CAD ${amount}`;

const ok = (data: unknown, message = "OK") =>
  HttpResponse.json({ status: "success", message, data });
const refuse = (status: number, message: string) =>
  HttpResponse.json({ status: "error", message }, { status });

const item = (overrides: Partial<ContractorItem> = {}): ContractorItem => ({
  item_id: "item_08",
  invoice_id: "invoice_02",
  kind: "adjustment",
  type: "other",
  description: "Design software licence",
  amount: "150.0000",
  currency: "CAD",
  item_date: "2026-11-01",
  attachments: [],
  recurring: true,
  status: "approved",
  decision_note: null,
  removal_reason: null,
  created_at: "2026-11-23T12:19:31.000Z",
  ...overrides,
});
const licence = item();
// A contractor-submitted item waiting for the business's decision.
const launchBonus = item({
  item_id: "item_04",
  type: "bonus",
  description: "Launch bonus agreed with Jordan",
  amount: "500.0000",
  recurring: false,
  status: "pending",
});

// The doc's "Fixed rate, open cycle": November, 8,000 fee plus the licence.
const openCycle = (
  overrides: Partial<ContractorInvoice> = {},
): ContractorInvoice =>
  makeContractorInvoice({
    invoice_id: "invoice_02",
    number: null,
    period_start: "2026-11-01",
    period_end: "2026-11-30",
    due_date: "2026-11-30",
    base_lines: [
      {
        label: "Contract fee",
        rate: "8000.0000",
        from: "2026-11-01",
        to: "2026-11-30",
        days: 30,
        cycle_days: 30,
        amount: "8000.0000",
      },
    ],
    items_amount: "150.0000",
    total: "8150.0000",
    balance_due: "8150.0000",
    status: "open",
    display_status: "open",
    payment_channel: null,
    items: [licence],
    ...overrides,
  });

const contractDetail = (
  overrides: Partial<ContractorDetail> = {},
): ContractorDetail => ({
  hire_id: "hire_04",
  contract_number: "CN-2026-001",
  contract_status: "active",
  contractor: {
    full_name: "Maya Chen",
    business_name: "Chen Design Ltd",
    job_title: "Product Designer",
  },
  payment_channel: "invoice",
  work_submitters: { client: true, contractor: true },
  schedule: null,
  details: {
    compensation: {
      amount: "8000.0000",
      currency: "CAD",
      pay_frequency: "monthly",
      contract_type: "fixed_rate",
    },
  },
  current_cycle: openCycle(),
  history: [],
  ...overrides,
});

// The doc's "Issued as its own invoice to pay now".
const conferenceTicket = makeContractorInvoice({
  invoice_id: "invoice_05",
  number: "CN-2026-001-002",
  kind: "one_off",
  period_start: "2026-11-23",
  period_end: "2026-11-23",
  due_date: "2026-11-23",
  base_amount: "0.0000",
  items_amount: "1200.0000",
  total: "1200.0000",
  balance_due: "1200.0000",
});

// Serves the contract (counting reads, since every change must read it
// again) and the hiring metadata the item forms take their types from.
function useContractApi(contract: ContractorDetail = contractDetail()) {
  const reads = { contract: 0 };
  server.use(
    http.get(`${hire}/contract`, () => {
      reads.contract += 1;
      return ok(contract, "Contract retrieved.");
    }),
    http.get(`${hires}/metadata`, () =>
      ok({
        invoice_item_types: [
          { key: "bonus", label: "Bonus" },
          { key: "overtime", label: "Overtime" },
          { key: "expense", label: "Expense" },
          { key: "milestone", label: "Milestone" },
          { key: "other", label: "Other" },
        ],
        currencies: [{ key: "CAD", label: "CAD" }],
      }),
    ),
  );
  return reads;
}

// Records the bodies sent to one write endpoint and answers with `respond`.
function useWrite(
  method: "post" | "delete",
  url: string,
  respond: () => Response,
) {
  const sent: unknown[] = [];
  server.use(
    http[method](url, async ({ request }) => {
      sent.push(await request.json());
      return respond();
    }),
  );
  return sent;
}

// Stands in for the pay flow, showing what the contract page handed over.
function PayFlow() {
  return <output aria-label="Pay flow">{JSON.stringify(useLocation().state)}</output>;
}

function renderContract() {
  return renderWithProviders(
    <Routes>
      <Route
        path={`${billsRoutes.contracts}/:id`}
        element={<BillContractDetails />}
      />
      <Route path={billsRoutes.pay} element={<PayFlow />} />
    </Routes>,
    {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
      initialEntries: [billContractPath("hire_04")],
    },
  );
}

const loaded = () =>
  screen.findByRole("heading", { name: "Chen Design Ltd" });

// The fee and item rows: label, detail line and amount.
const rowOf = (text: string) => screen.getByText(text).parentElement!.parentElement!;

const payFlowState = async () =>
  JSON.parse(
    (await screen.findByRole("status", { name: "Pay flow" })).textContent!,
  );

describe("reading the contract", { timeout: 15_000 }, () => {
  it("shows the open cycle's total, due date, fee and approved items", async () => {
    useContractApi();
    renderContract();

    await loaded();
    expect(screen.getByText(cad("8,150.00"))).toBeInTheDocument();
    expect(screen.getByText("Payment Due on 30/11/2026")).toBeInTheDocument();
    expect(screen.getByText("2 items")).toBeInTheDocument();
    // A fee line covering the whole cycle shows only its dates.
    expect(rowOf("Contract fee")).toHaveTextContent(
      `Contract feeNov 1 - Nov 30${cad("8,000.00")}`,
    );
    expect(rowOf("Design software licence")).toHaveTextContent(cad("150.00"));
  });

  // The doc: when a new rate starts inside the open cycle, base_lines holds
  // two prorated lines and base_amount is their sum.
  it("shows a mid-cycle rate change as two prorated fee lines", async () => {
    const line = {
      label: "Contract fee",
      cycle_days: 30,
      days: 15,
    };
    useContractApi(
      contractDetail({
        current_cycle: openCycle({
          base_amount: "8250.0000",
          base_lines: [
            { ...line, rate: "8000.0000", from: "2026-11-01", to: "2026-11-15", amount: "4000.0000" },
            { ...line, rate: "8500.0000", from: "2026-11-16", to: "2026-11-30", amount: "4250.0000" },
          ],
          total: "8400.0000",
          balance_due: "8400.0000",
        }),
      }),
    );
    renderContract();

    await loaded();
    const lines = screen.getAllByText("Contract fee").map((label) =>
      label.parentElement!.parentElement!,
    );
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveTextContent(
      `Nov 1 - Nov 15 · 15 of 30 days${cad("4,000.00")}`,
    );
    expect(lines[1]).toHaveTextContent(
      `Nov 16 - Nov 30 · 15 of 30 days${cad("4,250.00")}`,
    );
    expect(screen.getByText("3 items")).toBeInTheDocument();
  });

  it("shows one fee row for an older invoice that has no fee lines", async () => {
    useContractApi(
      contractDetail({ current_cycle: openCycle({ base_lines: [] }) }),
    );
    renderContract();

    await loaded();
    expect(rowOf("Monthly payment")).toHaveTextContent(
      `Monthly paymentFixed Rate${cad("8,000.00")}`,
    );
  });

  it("shows the server's error with a way back when the contract can't be read", async () => {
    server.use(
      http.get(`${hire}/contract`, () => refuse(404, "Contract not found.")),
    );
    renderContract();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Contract not found.",
    );
    expect(
      screen.getByRole("link", { name: "Back to contracts" }),
    ).toHaveAttribute("href", billsRoutes.contracts);
  });
});

describe("adjusting the open invoice", { timeout: 15_000 }, () => {
  async function openAdjust(user: UserEvent) {
    await loaded();
    await user.click(screen.getByRole("button", { name: "Adjust Invoice" }));
    const dialog = within(
      screen.getByRole("dialog", { name: "Add item to Invoice" }),
    );
    await dialog.findByRole("option", { name: "Bonus" });
    return dialog;
  }

  // The doc's "Bonus added".
  it("adds an approved item and reads the contract again", async () => {
    const reads = useContractApi();
    const sent = useWrite("post", `${hire}/contract/items`, () =>
      ok({ item: {}, invoice: {} }, "Item added to the invoice."),
    );
    const { user } = renderContract();

    const dialog = await openAdjust(user);
    await user.selectOptions(dialog.getByLabelText(/^Type of Adjustment/), "bonus");
    await user.type(dialog.getByLabelText(/^Amount/), "350");
    const date = dialog.getByLabelText(/^Date/);
    await user.clear(date);
    await user.type(date, "2026-11-23");
    await user.type(dialog.getByLabelText(/^Description/), "Q4 performance bonus");
    await user.click(dialog.getByRole("button", { name: "Add Item" }));

    await waitFor(() => expect(sent).toHaveLength(1));
    await waitFor(() => expect(reads.contract).toBe(2));
    expect(sent).toEqual([
      {
        type: "bonus",
        amount: "350",
        item_date: "2026-11-23",
        description: "Q4 performance bonus",
        recurring: false,
        attachments: [],
      },
    ]);
    expect(
      screen.queryByRole("dialog", { name: "Add item to Invoice" }),
    ).not.toBeInTheDocument();
  });

  it("asks for a reason before sending an adjustment", async () => {
    useContractApi();
    const sent = useWrite("post", `${hire}/contract/items`, () => ok({}));
    const { user } = renderContract();

    const dialog = await openAdjust(user);
    await user.selectOptions(dialog.getByLabelText(/^Type of Adjustment/), "bonus");
    await user.type(dialog.getByLabelText(/^Amount/), "350");
    await user.click(dialog.getByRole("button", { name: "Add Item" }));

    expect(
      await dialog.findByText("Add a reason for this adjustment"),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  // The doc: 409 once the contract has ended. It gives no message text, so
  // the test only requires the server's own message to be shown.
  it("keeps the dialog open with the reason a 409 gives", async () => {
    const message = "This contract has ended.";
    useContractApi();
    useWrite("post", `${hire}/contract/items`, () => refuse(409, message));
    const { user } = renderContract();

    const dialog = await openAdjust(user);
    await user.selectOptions(dialog.getByLabelText(/^Type of Adjustment/), "bonus");
    await user.type(dialog.getByLabelText(/^Amount/), "350");
    await user.type(dialog.getByLabelText(/^Description/), "Q4 performance bonus");
    await user.click(dialog.getByRole("button", { name: "Add Item" }));

    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
  });

  // The doc's "Removed".
  it("removes an item with the reason given", async () => {
    const reads = useContractApi();
    const sent = useWrite("delete", `${hire}/contract/items/item_08`, () =>
      ok({ item: {}, invoice: {} }, "Item removed."),
    );
    const { user } = renderContract();

    await loaded();
    await user.click(
      screen.getByRole("button", { name: "Remove Design software licence" }),
    );
    const dialog = within(
      screen.getByRole("dialog", { name: "Remove invoice item" }),
    );
    await user.type(
      dialog.getByLabelText(/^Reason for removal/),
      "Duplicate of the launch bonus",
    );
    await user.click(dialog.getByRole("button", { name: "Remove" }));

    await waitFor(() =>
      expect(sent).toEqual([{ reason: "Duplicate of the launch bonus" }]),
    );
    await waitFor(() => expect(reads.contract).toBe(2));
  });
});

describe("deciding a pending item", { timeout: 15_000 }, () => {
  const withPending = () =>
    contractDetail({
      current_cycle: openCycle({
        pending_items: 1,
        items: [licence, launchBonus],
      }),
    });
  const decide = `${hire}/invoices/invoice_02/items/item_04/decide`;

  async function viewPending(user: UserEvent) {
    await loaded();
    const row = within(
      rowOf("Launch bonus agreed with Jordan").parentElement!,
    );
    await user.click(row.getByRole("button", { name: "View" }));
    return within(screen.getByRole("dialog", { name: "Invoice item" }));
  }

  it("holds back finalizing while an item is pending", async () => {
    useContractApi(withPending());
    renderContract();

    await loaded();
    expect(
      screen.getByRole("button", { name: "Finalize invoice and pay" }),
    ).toBeDisabled();
    expect(
      screen.getByText("Review pending items before finalizing."),
    ).toBeInTheDocument();
  });

  // The doc's "Bonus approved".
  it("approves an item", async () => {
    const reads = useContractApi(withPending());
    const sent = useWrite("post", decide, () => ok({}, "Item approved."));
    const { user } = renderContract();

    const dialog = await viewPending(user);
    await user.click(dialog.getByRole("button", { name: "Approve" }));

    expect(await screen.findByText("Invoice Item Approved")).toBeInTheDocument();
    expect(sent).toEqual([{ decision: "approved" }]);
    expect(reads.contract).toBe(2);
  });

  // The doc's "Overtime rejected": the note is shown to the contractor.
  it("rejects an item only with a reason, and sends it as the note", async () => {
    useContractApi(withPending());
    const sent = useWrite("post", decide, () => ok({}, "Item rejected."));
    const { user } = renderContract();

    const dialog = await viewPending(user);
    await user.click(dialog.getByRole("button", { name: "Reject" }));
    const reject = within(
      screen.getByRole("dialog", { name: "Reject Invoice item" }),
    );
    const submit = reject.getByRole("button", { name: "Reject" });
    expect(submit).toBeDisabled();
    await user.type(
      reject.getByLabelText(/^Reason for rejection/),
      "Release support is part of the retainer.",
    );
    await user.click(submit);

    expect(await screen.findByText("Invoice Item Rejected")).toBeInTheDocument();
    expect(sent).toEqual([
      { decision: "rejected", note: "Release support is part of the retainer." },
    ]);
  });
});

describe("finalizing the open invoice", { timeout: 15_000 }, () => {
  const finalize = `${hire}/invoices/invoice_02/finalize`;
  const finalized = (overrides: Partial<ContractorInvoice> = {}) =>
    openCycle({
      number: "CN-2026-001-004",
      due_date: "2026-11-23",
      status: "issued",
      display_status: "issued",
      payment_channel: "invoice",
      ...overrides,
    });

  async function confirmFinalize(user: UserEvent, button: string) {
    await loaded();
    await user.click(screen.getByRole("button", { name: button }));
    const dialog = within(
      screen.getByRole("dialog", { name: "Finalize invoice" }),
    );
    expect(dialog.getByText(cad("8,150.00"))).toBeInTheDocument();
    return dialog;
  }

  // The doc's "Issued and ready to pay": the invoice is then paid on its own.
  it("issues the invoice and opens the pay flow for it", async () => {
    useContractApi();
    const sent = useWrite("post", finalize, () =>
      ok({ invoice: finalized(), next_cycle: openCycle() }),
    );
    const { user } = renderContract();

    const dialog = await confirmFinalize(user, "Finalize invoice and pay");
    await user.click(dialog.getByRole("button", { name: "Finalize and pay" }));

    expect(await payFlowState()).toEqual({
      invoiceIds: ["invoice_02"],
      hireId: "hire_04",
      returnTo: billContractPath("hire_04"),
    });
    // The doc's request has no fields; the page sends an empty object.
    expect(sent).toEqual([{}]);
  });

  // The doc: a contractor on a pay schedule is settled_by_payroll instead.
  it("only finalizes an invoice that payroll settles", async () => {
    useContractApi(contractDetail({ payment_channel: "payroll" }));
    useWrite("post", finalize, () =>
      ok({
        invoice: finalized({
          status: "settled_by_payroll",
          display_status: "settled_by_payroll",
          payment_channel: "payroll",
        }),
      }),
    );
    const { user } = renderContract();

    const dialog = await confirmFinalize(user, "Finalize invoice");
    await user.click(dialog.getByRole("button", { name: "Finalize invoice" }));

    expect(await screen.findByText("Invoice Finalized")).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Pay flow" })).not.toBeInTheDocument();
  });

  // The doc's "Pending items first" 409, e.g. an item submitted meanwhile.
  it("keeps the confirmation open with the reason a 409 gives", async () => {
    const message =
      "Approve or reject the pending items before finalizing this invoice.";
    useContractApi();
    useWrite("post", finalize, () => refuse(409, message));
    const { user } = renderContract();

    const dialog = await confirmFinalize(user, "Finalize invoice and pay");
    await user.click(dialog.getByRole("button", { name: "Finalize and pay" }));

    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
  });

  // The doc lists no outcome for a lost connection or a server error: the
  // invoice may already be issued, so finalizing again is blocked until the
  // contract is read again.
  it("blocks another finalize until the status is refreshed after a server error", async () => {
    const reads = useContractApi();
    const sent = useWrite("post", finalize, () => refuse(500, "Server error"));
    const { user } = renderContract();

    const dialog = await confirmFinalize(user, "Finalize invoice and pay");
    await user.click(dialog.getByRole("button", { name: "Finalize and pay" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent(
      "We could not confirm the result. Refresh the status before trying again.",
    );
    await user.click(dialog.getByRole("button", { name: "Cancel" }));

    const finalizeButton = screen.getByRole("button", {
      name: "Finalize invoice and pay",
    });
    expect(finalizeButton).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Refresh status" }));

    await waitFor(() => expect(reads.contract).toBe(2));
    expect(
      await screen.findByRole("button", { name: "Finalize invoice and pay" }),
    ).toBeEnabled();
    expect(sent).toHaveLength(1);
  });
});

describe("one-off payments", { timeout: 15_000 }, () => {
  async function openOneOff(user: UserEvent) {
    await loaded();
    await user.click(screen.getByRole("button", { name: "Add one-off payment" }));
    return within(screen.getByRole("dialog", { name: "Add One-off payment" }));
  }

  // The doc's "Issued as its own invoice to pay now".
  it("issues a one-off on its own and opens the pay flow for it", async () => {
    useContractApi();
    const sent = useWrite("post", `${hire}/one-off-payments`, () =>
      ok({ item: null, invoice: conferenceTicket, pay_now: true }),
    );
    const { user } = renderContract();

    const dialog = await openOneOff(user);
    await user.type(dialog.getByLabelText(/^Amount/), "1200");
    await user.type(dialog.getByLabelText(/^Description/), "Conference ticket");
    await user.click(dialog.getByRole("button", { name: "Add and pay now" }));

    expect(await payFlowState()).toEqual({
      invoiceIds: ["invoice_05"],
      hireId: "hire_04",
      returnTo: billContractPath("hire_04"),
    });
    expect(sent).toEqual([
      {
        amount: "1200",
        currency: "CAD",
        description: "Conference ticket",
        attachments: [],
        add_to_next_invoice: false,
      },
    ]);
  });

  // The doc's one-off upload URL: the receipt is sent straight to storage
  // and the one-off then carries its file key.
  const receipt = new File(["receipt"], "travel-receipt.pdf", {
    type: "application/pdf",
  });
  const receiptReference = {
    file_name: "travel-receipt.pdf",
    content_type: "application/pdf",
    size_bytes: receipt.size,
  };
  const fileKey =
    "business-hires/biz_01/contract-items/hire_04/travel-receipt.pdf";

  function useReceiptUpload() {
    const uploadUrl = "https://files.rolla.test/travel-receipt.pdf";
    const presigned = useWrite(
      "post",
      `${hire}/one-off-payments/presigned-url`,
      () =>
        ok({
          upload_url: uploadUrl,
          file_key: fileKey,
          method: "PUT",
          headers: { "Content-Type": "application/pdf" },
        }),
    );
    const uploaded: string[] = [];
    server.use(
      http.put(uploadUrl, async ({ request }) => {
        uploaded.push(await request.text());
        return new HttpResponse(null, { status: 200 });
      }),
    );
    return { presigned, uploaded };
  }

  // Fills in the doc's "Travel expense" with its receipt, for the next invoice.
  async function addTravelExpense(user: UserEvent, amount: string) {
    const dialog = await openOneOff(user);
    await user.type(dialog.getByLabelText(/^Amount/), amount);
    await user.type(dialog.getByLabelText(/^Description/), "Travel expense");
    // The picker has no accessible label, so it is found by its type.
    await user.upload(
      screen
        .getByRole("dialog", { name: "Add One-off payment" })
        .querySelector<HTMLInputElement>("input[type=file]")!,
      receipt,
    );
    await user.click(
      dialog.getByRole("switch", { name: "Add this to the next invoice" }),
    );
    await user.click(dialog.getByRole("button", { name: "Add Item" }));
    return dialog;
  }

  const travelExpense = (amount: string) => ({
    amount,
    currency: "CAD",
    description: "Travel expense",
    attachments: [{ ...receiptReference, file_key: fileKey }],
    add_to_next_invoice: true,
  });

  // The doc's "Added to the next invoice".
  it("adds a one-off with its receipt to the next invoice", async () => {
    const reads = useContractApi();
    const { presigned, uploaded } = useReceiptUpload();
    const sent = useWrite("post", `${hire}/one-off-payments`, () =>
      ok({ item: {}, invoice: openCycle(), pay_now: false }),
    );
    const { user } = renderContract();

    await addTravelExpense(user, "300");

    await waitFor(() => expect(sent).toEqual([travelExpense("300")]));
    await waitFor(() => expect(reads.contract).toBe(2));
    expect(presigned).toEqual([receiptReference]);
    expect(uploaded).toEqual(["receipt"]);
    expect(
      screen.queryByRole("status", { name: "Pay flow" }),
    ).not.toBeInTheDocument();
  });

  // The doc gives no text for a 422 on `amount` here, so the test only
  // requires the server's own message to be shown.
  it("does not upload the receipt again when a refused one-off is resent", async () => {
    const message = "Server says this amount is not allowed.";
    const reads = useContractApi();
    const { presigned, uploaded } = useReceiptUpload();
    const responses = [
      () =>
        HttpResponse.json(
          {
            status: "error",
            message: "Please check the highlighted fields and try again.",
            errors: { amount: message },
          },
          { status: 422 },
        ),
      () => ok({ item: {}, invoice: openCycle(), pay_now: false }),
    ];
    const sent = useWrite("post", `${hire}/one-off-payments`, () =>
      responses.shift()!(),
    );
    const { user } = renderContract();

    const dialog = await addTravelExpense(user, "300");
    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
    const amount = dialog.getByLabelText(/^Amount/);
    await user.clear(amount);
    await user.type(amount, "250");
    await user.click(dialog.getByRole("button", { name: "Add Item" }));

    await waitFor(() =>
      expect(sent).toEqual([travelExpense("300"), travelExpense("250")]),
    );
    await waitFor(() => expect(reads.contract).toBe(2));
    expect(presigned).toHaveLength(1);
    expect(uploaded).toHaveLength(1);
  });

  async function cancelTicket(user: UserEvent) {
    await loaded();
    await user.click(
      within(screen.getByRole("table")).getByRole("button", {
        name: "Actions for CN-2026-001-002",
      }),
    );
    await user.click(screen.getByRole("menuitem", { name: "Cancel Invoice" }));
  }

  // The doc's "Cancelled": no fields; the page sends an empty object.
  it("cancels an unpaid one-off invoice", async () => {
    const reads = useContractApi(contractDetail({ history: [conferenceTicket] }));
    const sent = useWrite("post", `${hire}/invoices/invoice_05/cancel`, () =>
      ok({ invoice: { ...conferenceTicket, status: "cancelled" } }),
    );
    const { user } = renderContract();

    await cancelTicket(user);

    await waitFor(() => expect(sent).toEqual([{}]));
    await waitFor(() => expect(reads.contract).toBe(2));
  });

  // The doc's "Already cancelled", e.g. from another tab.
  it("shows the reason a 409 gives", async () => {
    const message = "This one-off invoice is already cancelled.";
    useContractApi(contractDetail({ history: [conferenceTicket] }));
    useWrite("post", `${hire}/invoices/invoice_05/cancel`, () =>
      refuse(409, message),
    );
    const { user } = renderContract();

    await cancelTicket(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

describe("changing the pay rate", { timeout: 15_000 }, () => {
  // The open cycle runs Nov 1 - Nov 30 and the date defaults to today.
  const today = () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-23T12:00:00"));
  };

  // Serves the hire and hiring metadata the pencil reads, and records every
  // edit sent for the hire.
  function useHireApi({
    hire: value = makeHire(),
    metadata = makeHireMetadata(),
    edit = () =>
      ok(
        {
          hire: makeHire({
            compensation: { ...makeHire().compensation!, amount: "9000.0000" },
          }),
          invitation_queued: null,
        },
        "Hire updated.",
      ),
  }: {
    hire?: ReturnType<typeof makeHire>;
    metadata?: ReturnType<typeof makeHireMetadata>;
    edit?: () => Response;
  } = {}) {
    const sent: unknown[] = [];
    server.use(
      http.get(hire, () => ok({ hire: value })),
      http.get(`${hires}/metadata`, () => ok(metadata)),
      http.patch(hire, async ({ request }) => {
        sent.push(await request.json());
        return edit();
      }),
    );
    return sent;
  }

  async function openPencil(user: UserEvent) {
    await loaded();
    await user.click(screen.getByRole("button", { name: "Edit pay amount" }));
    return within(
      await screen.findByRole("form", { name: "Edit compensation details" }),
    );
  }

  async function newRate(
    form: ReturnType<typeof within>,
    user: UserEvent,
    amount: string,
    from?: string,
  ) {
    const rate = form.getByLabelText(/^Pay Rate per month/);
    await user.clear(rate);
    await user.type(rate, amount);
    if (from) {
      const date = form.getByLabelText(/^Effective From/);
      await user.clear(date);
      await user.type(date, from);
    }
    await user.click(form.getByRole("button", { name: "Save Changes" }));
  }

  // The doc's "Contractor: new rate from a date inside the open cycle".
  it("sends the new rate with the day it starts, then reads the contract again", async () => {
    today();
    const reads = useContractApi();
    const sent = useHireApi();
    const { user } = renderContract();

    const form = await openPencil(user);
    // The date only applies to a new amount.
    expect(form.queryByLabelText(/^Effective From/)).not.toBeInTheDocument();
    await newRate(form, user, "9000", "2026-11-26");

    await waitFor(() => expect(sent).toHaveLength(1));
    await waitFor(() => expect(reads.contract).toBe(2));
    expect(sent).toEqual([
      { compensation: { amount: "9000", effective_from: "2026-11-26" } },
    ]);
    expect(
      screen.queryByRole("form", { name: "Edit compensation details" }),
    ).not.toBeInTheDocument();
  });

  it("starts the new rate today unless another day is chosen", async () => {
    today();
    useContractApi();
    const sent = useHireApi();
    const { user } = renderContract();

    const form = await openPencil(user);
    await newRate(form, user, "9000");

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent).toEqual([
      { compensation: { amount: "9000", effective_from: "2026-11-23" } },
    ]);
  });

  // The doc: a rate change cannot be scheduled after the end of the open
  // cycle (422 on compensation.effective_from). The date field's own limit
  // stops the form before anything is sent.
  it("refuses a start date after the open cycle ends", async () => {
    today();
    useContractApi();
    const sent = useHireApi();
    const { user } = renderContract();

    const form = await openPencil(user);
    await newRate(form, user, "9000", "2026-12-01");

    const date = form.getByLabelText(/^Effective From/);
    expect(date).toHaveAttribute("max", "2026-11-30");
    expect(date).toBeInvalid();
    expect(
      screen.getByRole("form", { name: "Edit compensation details" }),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  // The doc's 422 on compensation.effective_from gives no message text, so
  // the test only requires the server's own message under the date.
  it("shows the server's error on the start date under that field", async () => {
    today();
    const message = "Server says this date can't be used.";
    useContractApi();
    useHireApi({
      edit: () =>
        HttpResponse.json(
          {
            status: "error",
            message: "Please check the highlighted fields and try again.",
            data: { errors: { "compensation.effective_from": message } },
          },
          { status: 422 },
        ),
    });
    const { user } = renderContract();

    const form = await openPencil(user);
    await newRate(form, user, "9000", "2026-11-26");

    // The field's error sits in the same block as the date input.
    const field = form.getByLabelText(/^Effective From/).closest("div")!
      .parentElement!;
    await waitFor(() => expect(field).toHaveTextContent(message));
  });

  // The doc: an active hire only accepts the fields listed in
  // metadata.active_editable_fields.
  it.each([
    ["the hire is no longer active", { hire: makeHire({ status: "terminated" }) }],
    [
      "pay is not an editable field",
      {
        metadata: makeHireMetadata({
          active_editable_fields: ["job_title", "department"],
        }),
      },
    ],
  ])("does not open when %s", async (_, api) => {
    useContractApi();
    const sent = useHireApi(api);
    const { user } = renderContract();

    await loaded();
    await user.click(screen.getByRole("button", { name: "Edit pay amount" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The pay for this contract can't be changed right now.",
    );
    expect(
      screen.queryByRole("form", { name: "Edit compensation details" }),
    ).not.toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it("shows why the hire could not be read", async () => {
    const message = "Hire not found.";
    useContractApi();
    server.use(
      http.get(hire, () => refuse(404, message)),
      http.get(`${hires}/metadata`, () => ok(makeHireMetadata())),
    );
    const { user } = renderContract();

    await loaded();
    await user.click(screen.getByRole("button", { name: "Edit pay amount" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(
      screen.getByRole("button", { name: "Edit pay amount" }),
    ).toBeEnabled();
  });
});
