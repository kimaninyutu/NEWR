import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import type { ContractorPayment } from "@/utils/lib/types/contractor-bills.types";
import { billPaymentPath, billsRoutes } from "../routes";
import { BillPaymentDetails } from "./payments-page";

// Requests and responses follow Hiring_API.md: "Payment details",
// "Download a receipt" and "Retry a failed payment".
const api = "https://api.rolla.test/test-business";
const payments = `${api}/hires/payments`;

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

const ORIGINAL = "00000000-0000-4000-8000-000000000000";
const OTHER = "00000000-0000-4000-8000-000000000001";
const wallet = (account_id: string, balance: string, status = "active") => ({
  account_id,
  currency: "CAD",
  balance,
  ledger_balance: balance,
  status,
});

const payment = (overrides: Partial<ContractorPayment>): ContractorPayment => ({
  invoice_id: "invoice_02",
  hire_id: "hire_04",
  number: "CN-2026-001-004",
  contractor: {
    hire_id: "hire_04",
    full_name: "Maya Chen",
    business_name: "Chen Design Ltd",
  },
  amount: "8650.0000",
  currency: "CAD",
  method: null,
  method_label: null,
  wallet: null,
  status: "failed",
  invoice_status: "issued",
  failure_reason: "The payout could not be queued; retry the payment.",
  reference: null,
  transaction_id: null,
  provider_reference: null,
  paid_at: null,
  initiated_at: null,
  due_date: "2026-11-23",
  ...overrides,
});
// The doc's "Completed" payment details.
const completed = payment({
  invoice_id: "invoice_04",
  number: "CN-2026-001-002",
  amount: "1200.0000",
  method: "interac",
  method_label: "Interac e-Transfer",
  wallet: { account_id: ORIGINAL, currency: "CAD" },
  status: "completed",
  invoice_status: "paid",
  failure_reason: null,
  reference: "TXN-20261123-00003",
  paid_at: "2026-11-23T12:19:33.692Z",
});
// The doc's failed payment: it failed before its payout was created, so it
// has no wallet on record.
const failedBeforePayout = payment({});
// A payout that was created from a wallet and then failed.
const failedPayout = payment({
  method: "interac",
  method_label: "Interac e-Transfer",
  wallet: { account_id: ORIGINAL, currency: "CAD" },
  failure_reason: "The contractor's bank rejected the transfer.",
});

// Serves the payment (counting reads) and the business's wallets.
function usePaymentApi(
  value: ContractorPayment,
  wallets = [wallet(ORIGINAL, "50000.0000"), wallet(OTHER, "12000.0000")],
) {
  const reads = { payment: 0 };
  server.use(
    http.get(`${payments}/${value.invoice_id}`, () => {
      reads.payment += 1;
      return ok({ payment: value }, "Payment retrieved.");
    }),
    http.get(`${api}/wallets`, () => ok(wallets)),
  );
  return reads;
}

function useRetry(respond: () => Response) {
  const sent: unknown[] = [];
  server.use(
    http.post(`${payments}/invoice_02/retry`, async ({ request }) => {
      sent.push(await request.json());
      return respond();
    }),
  );
  return sent;
}
const retried = () =>
  ok(
    { payment: { ...failedPayout, status: "pending", failure_reason: null } },
    "Payment retried.",
  );

function renderDetails(invoiceId: string) {
  return renderWithProviders(
    <Routes>
      <Route
        path={`${billsRoutes.payments}/:id`}
        element={<BillPaymentDetails />}
      />
    </Routes>,
    {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
      initialEntries: [billPaymentPath(invoiceId)],
    },
  );
}

const loaded = () =>
  screen.findByRole("heading", { name: "Payment details" });

// A labelled value in the details list.
const detail = (label: string) =>
  screen.getByText(label, { selector: "dt" }).nextElementSibling;

async function openRetry(user: UserEvent) {
  await loaded();
  await user.click(screen.getByRole("button", { name: "Retry payment" }));
  const dialog = within(screen.getByRole("dialog", { name: "Retry payment" }));
  // The wallets load once the dialog opens.
  await dialog.findByRole("combobox", { name: /^Wallet/ });
  return dialog;
}

const confirmRetry = (dialog: ReturnType<typeof within>) =>
  dialog.getByRole("button", { name: "Retry payment" });

describe("a completed payment", () => {
  it("shows who was paid, how much and how", async () => {
    usePaymentApi(completed);
    renderDetails("invoice_04");

    await loaded();
    expect(screen.getByText("Chen Design Ltd")).toBeInTheDocument();
    expect(screen.getByText(cad("1,200.00"))).toBeInTheDocument();
    expect(detail("Reference")).toHaveTextContent("TXN-20261123-00003");
    expect(detail("Invoice number")).toHaveTextContent("CN-2026-001-002");
    expect(detail("Payment date")).toHaveTextContent("23/11/2026");
    expect(detail("Payment method")).toHaveTextContent("Interac e-Transfer");
    expect(detail("Wallet")).toHaveTextContent("CAD wallet");
    expect(
      screen.queryByRole("button", { name: "Retry payment" }),
    ).not.toBeInTheDocument();
  });

  it("opens the receipt link the server returns", async () => {
    usePaymentApi(completed);
    const url = "https://files.rolla.test/receipt.pdf";
    server.use(
      http.get(`${payments}/invoice_04/receipt`, () =>
        ok({ url, expires_at: "2026-11-23T12:34:33.000Z" }),
      ),
    );
    // jsdom cannot open a new tab, so the link's click is observed instead.
    const opened: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function (this: HTMLAnchorElement) {
        opened.push(this);
      },
    );
    const { user } = renderDetails("invoice_04");

    await loaded();
    await user.click(screen.getByRole("button", { name: "Download receipt" }));

    await waitFor(() => expect(opened).toHaveLength(1));
    expect(opened[0]).toHaveAttribute("href", url);
    expect(opened[0]).toHaveAttribute("target", "_blank");
  });

  // The doc's "Not settled yet", e.g. a payment that was reversed meanwhile.
  it("shows the reason a 409 gives for the receipt", async () => {
    const message = "The receipt is available once the payment has completed.";
    usePaymentApi(completed);
    server.use(
      http.get(`${payments}/invoice_04/receipt`, () => refuse(409, message)),
    );
    const { user } = renderDetails("invoice_04");

    await loaded();
    await user.click(screen.getByRole("button", { name: "Download receipt" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(
      screen.getByRole("button", { name: "Download receipt" }),
    ).toBeEnabled();
  });
});

describe("retrying a failed payment", () => {
  it("shows why the payment failed", async () => {
    usePaymentApi(failedBeforePayout);
    renderDetails("invoice_02");

    await loaded();
    expect(
      screen.getByText("The payout could not be queued; retry the payment."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Download receipt" }),
    ).not.toBeInTheDocument();
  });

  // The doc: a payment that failed before its payout was created has no
  // wallet on record, so the backend uses the business's wallet in the
  // invoice currency when none is sent.
  it("leaves the wallet to the backend when the payment has none on record", async () => {
    const reads = usePaymentApi(failedBeforePayout);
    const sent = useRetry(retried);
    const { user } = renderDetails("invoice_02");

    const dialog = await openRetry(user);
    expect(
      dialog.getByText(
        "The payment is sent again from your CAD wallet, without a new code.",
      ),
    ).toBeInTheDocument();
    expect(dialog.getByRole("combobox", { name: /^Wallet/ })).toHaveValue("");
    await user.click(confirmRetry(dialog));

    expect(await screen.findByText("Payment Submitted")).toBeInTheDocument();
    expect(sent).toEqual([{}]);
    await waitFor(() => expect(reads.payment).toBe(2));
  });

  // The doc: retry uses the original wallet unless another one is sent.
  it("retries from the original wallet, or from the one chosen instead", async () => {
    usePaymentApi(failedPayout);
    const sent = useRetry(retried);
    const { user } = renderDetails("invoice_02");

    const dialog = await openRetry(user);
    const choice = dialog.getByRole("combobox", { name: /^Wallet/ });
    expect(choice).toHaveValue(ORIGINAL);
    await user.selectOptions(choice, OTHER);
    await user.click(confirmRetry(dialog));

    expect(await screen.findByText("Payment Submitted")).toBeInTheDocument();
    expect(sent).toEqual([{ wallet_account_id: OTHER }]);
  });

  // The doc: retry never switches wallet by itself; a wallet that is no
  // longer active is a 422, so the user is asked to choose one first.
  it("asks for another wallet when the original one is no longer active", async () => {
    usePaymentApi(failedPayout, [
      wallet(ORIGINAL, "50000.0000", "inactive"),
      wallet(OTHER, "12000.0000"),
    ]);
    const sent = useRetry(retried);
    const { user } = renderDetails("invoice_02");

    const dialog = await openRetry(user);
    expect(
      dialog.getByText(
        "The wallet used for the original payment is no longer active. Choose another wallet to retry.",
      ),
    ).toBeInTheDocument();
    expect(confirmRetry(dialog)).toBeDisabled();
    await user.selectOptions(dialog.getByRole("combobox", { name: /^Wallet/ }), OTHER);
    await user.click(confirmRetry(dialog));

    expect(await screen.findByText("Payment Submitted")).toBeInTheDocument();
    expect(sent).toEqual([{ wallet_account_id: OTHER }]);
  });

  it("cannot retry without an active wallet in the payment's currency", async () => {
    usePaymentApi(failedPayout, [
      { ...wallet(OTHER, "12000.0000"), currency: "USD" },
    ]);
    const { user } = renderDetails("invoice_02");

    await loaded();
    await user.click(screen.getByRole("button", { name: "Retry payment" }));
    const dialog = within(screen.getByRole("dialog", { name: "Retry payment" }));

    expect(
      await dialog.findByText(
        "You need an active CAD wallet to retry this payment.",
      ),
    ).toBeInTheDocument();
    expect(confirmRetry(dialog)).toBeDisabled();
  });

  // The doc's 422 on wallet_account_id, e.g. the wallet was closed after the
  // dialog opened. It gives no message text, so the server's own is required.
  it("keeps the dialog open with the reason a 422 gives", async () => {
    const message = "Server says this wallet can't be used.";
    usePaymentApi(failedPayout);
    useRetry(() =>
      refuse(422, "Please check the highlighted fields and try again.", {
        wallet_account_id: message,
      }),
    );
    const { user } = renderDetails("invoice_02");

    const dialog = await openRetry(user);
    await user.click(confirmRetry(dialog));

    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText("Payment Submitted")).not.toBeInTheDocument();
  });

  // The doc lists no outcome for a lost connection or a server error: the
  // payout may have gone out, so retrying again is blocked until the
  // payment is read again.
  it("blocks another retry until the status is refreshed after a server error", async () => {
    const reads = usePaymentApi(failedPayout);
    const sent = useRetry(() => HttpResponse.error());
    const { user } = renderDetails("invoice_02");

    const dialog = await openRetry(user);
    await user.click(confirmRetry(dialog));
    expect(await dialog.findByRole("alert")).toHaveTextContent(
      "We could not confirm the result. Refresh the status before trying again.",
    );
    expect(confirmRetry(dialog)).toBeDisabled();
    await user.click(dialog.getByRole("button", { name: "Cancel" }));

    expect(
      screen.getByRole("button", { name: "Retry payment" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Refresh status" }));

    await waitFor(() => expect(reads.payment).toBe(2));
    expect(
      await screen.findByRole("button", { name: "Retry payment" }),
    ).toBeEnabled();
    expect(sent).toHaveLength(1);
  });
});
