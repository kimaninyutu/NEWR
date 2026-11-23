import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { makeContractorInvoice } from "@/test/factories/contractor-invoice";
import BillPaymentFlow from "./payment-flow";

// Expected requests and responses follow Hiring_API.md:
// "Pay invoices: start (sends the OTP)" and "Pay invoices: confirm with the code".
const api = "https://api.rolla.test/test-business";
const WALLET = "00000000-0000-4000-8000-000000000000";
const CODE = "417776";

const invoice04 = makeContractorInvoice({
  invoice_id: "invoice_04",
  number: "CN-2026-001-005",
  total: "1200.0000",
  balance_due: "1200.0000",
});
const invoice02 = makeContractorInvoice({
  invoice_id: "invoice_02",
  number: "CN-2026-001-004",
  total: "8650.0000",
  balance_due: "8650.0000",
});

const ok = (data: unknown, message = "OK") =>
  HttpResponse.json({ status: "success", message, data });

const paidResult = () =>
  ok(
    {
      batch_id: "BATCH_1",
      paid_count: 2,
      failed_count: 0,
      total_debit: "9853.0000",
      invoices: [invoice04, invoice02].map((invoice) => ({
        ...invoice,
        outcome: { invoice_id: invoice.invoice_id, ok: true, reason: null },
      })),
    },
    "Payments sent.",
  );

// Every start is a new batch with its own token and emailed code.
const quote = (batch: number) =>
  ok(
    {
      batch_id: `BATCH_${batch}`,
      confirm_token: `TOKEN_${batch}`,
      expires_at: new Date(Date.now() + 5 * 60_000).toISOString(),
      invoices: [invoice04, invoice02],
      wallet: { account_id: WALLET, currency: "CAD", balance: "50000.0000" },
      total: "9850.0000",
      fees: "3.0000",
      total_debit: "9853.0000",
      balance_after: "40147.0000",
    },
    "Enter the code we emailed you to pay these invoices.",
  );

// Registers the payable list, a CAD wallet and the pay endpoints. Each test
// can replace the start or confirm response; every request body is recorded.
function usePaymentApi({
  pay = quote,
  confirm = paidResult,
}: { pay?: (batch: number) => Response; confirm?: () => Response } = {}) {
  const sent = {
    listStatus: undefined as string | null | undefined,
    pay: [] as unknown[],
    confirm: [] as unknown[],
  };
  server.use(
    http.get(`${api}/hires/invoices`, ({ request }) => {
      sent.listStatus = new URL(request.url).searchParams.get("status");
      return ok({
        invoices: [invoice04, invoice02],
        pagination: { page: 1, limit: 20, total: 2, total_pages: 1 },
      });
    }),
    http.get(`${api}/wallets`, () =>
      ok([
        {
          account_id: WALLET,
          currency: "CAD",
          balance: "50000.0000",
          ledger_balance: "50000.0000",
          status: "active",
        },
      ]),
    ),
    http.post(`${api}/hires/invoices/pay`, async ({ request }) => {
      sent.pay.push(await request.json());
      return pay(sent.pay.length);
    }),
    http.post(`${api}/hires/invoices/pay/confirm`, async ({ request }) => {
      sent.confirm.push(await request.json());
      return confirm();
    }),
  );
  return sent;
}

function renderPaymentFlow() {
  return renderWithProviders(<BillPaymentFlow />, {
    preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
  });
}

// The dialog leaves the page while a code is being checked and comes back as a
// new element, so always look it up again rather than keeping a reference.
const codeDialog = () =>
  screen.queryByRole("dialog", { name: "Transaction OTP" });

async function submitCode(user: UserEvent, code: string) {
  const dialog = within(
    await screen.findByRole("dialog", { name: "Transaction OTP" }),
  );
  await user.click(dialog.getByRole("textbox", { name: "Digit 1 of 6" }));
  await user.keyboard(code);
  await user.click(
    dialog.getByRole("button", { name: "Complete Transaction" }),
  );
}

// Selects both invoices, picks the wallet, opens the code dialog and submits
// the code.
async function payWithCode(user: UserEvent) {
  await chooseInvoicesAndWallet(user);
  expect(
    await screen.findByRole("heading", { name: "Review and confirm payment" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Confirm payment" }));
  await submitCode(user, CODE);
}

// Selects both invoices, picks the wallet and continues, which starts a batch.
async function chooseInvoicesAndWallet(user: UserEvent) {
  // The list also renders mobile cards that CSS hides; jsdom has no CSS, so
  // work in the desktop table.
  await screen.findAllByRole("checkbox", { name: "Select CN-2026-001-005" });
  const table = within(screen.getByRole("table"));
  await user.click(
    table.getByRole("checkbox", { name: "Select CN-2026-001-005" }),
  );
  await user.click(
    table.getByRole("checkbox", { name: "Select CN-2026-001-004" }),
  );
  await user.click(screen.getByRole("button", { name: "Continue" }));

  await user.click(await screen.findByRole("radio"));
  await user.click(screen.getByRole("button", { name: "Continue" }));
}

describe("paying contractor invoices", { timeout: 15_000 }, () => {
  it("pays the selected invoices from the chosen wallet with the emailed code", async () => {
    const sent = usePaymentApi();
    const { user } = renderPaymentFlow();

    await payWithCode(user);

    expect(
      await screen.findByText("Transaction Submitted"),
    ).toBeInTheDocument();
    expect(sent.listStatus).toBe("payable");
    expect(sent.pay).toEqual([
      { invoice_ids: ["invoice_04", "invoice_02"], wallet_account_id: WALLET },
    ]);
    expect(sent.confirm).toEqual([
      { batch_id: "BATCH_1", confirm_token: "TOKEN_1", code: CODE },
    ]);
  });

  // The doc: before any OTP is sent, an invoice under the wallet's minimum
  // payment is refused with 422 on invoice_ids.{id}. Backend: "Show it on that
  // invoice", so the user goes back to the list to untick it.
  it("marks a refused invoice in the list and pays the rest without it", async () => {
    const reason = "CAD 20.00 is below the CAD 50.00 minimum payment.";
    const sent = usePaymentApi({
      pay: (batch) =>
        batch === 1
          ? HttpResponse.json(
              {
                status: "error",
                message: "Please check the highlighted fields and try again.",
                data: { errors: { "invoice_ids.invoice_02": reason } },
              },
              { status: 422 },
            )
          : quote(batch),
    });
    const { user } = renderPaymentFlow();

    await chooseInvoicesAndWallet(user);

    expect(
      await screen.findByRole("heading", { name: "Select Invoices" }),
    ).toBeInTheDocument();
    const table = within(screen.getByRole("table"));
    const refused = table.getByRole("checkbox", {
      name: "Select CN-2026-001-004",
    });
    expect(refused).toHaveAccessibleDescription(reason);
    expect(
      table.getByRole("checkbox", { name: "Select CN-2026-001-005" }),
    ).not.toHaveAccessibleDescription();
    expect(codeDialog()).not.toBeInTheDocument();
    expect(sent.confirm).toHaveLength(0);

    // Unticking it clears the reason; the rest can be paid.
    await user.click(refused);
    expect(table.queryByText(reason)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", {
        name: "Review and confirm payment",
      }),
    ).toBeInTheDocument();
    expect(sent.pay).toEqual([
      { invoice_ids: ["invoice_04", "invoice_02"], wallet_account_id: WALLET },
      { invoice_ids: ["invoice_04"], wallet_account_id: WALLET },
    ]);
  });

  // The doc's "One sent, one failed" example: a payout that cannot be created
  // fails on its own and the batch carries on.
  it("reports each failed invoice instead of a success when some payouts fail", async () => {
    const reason = "The payout could not be queued; retry the payment.";
    usePaymentApi({
      confirm: () =>
        ok(
          {
            batch_id: "BATCH_1",
            paid_count: 1,
            failed_count: 1,
            total_debit: "9853.0000",
            invoices: [
              {
                ...invoice02,
                payment: {
                  ...invoice02.payment,
                  status: "failed",
                  failure_reason: reason,
                },
                outcome: { invoice_id: "invoice_02", ok: false, reason },
              },
              {
                ...invoice04,
                payment: { ...invoice04.payment, status: "pending" },
                outcome: { invoice_id: "invoice_04", ok: true, reason: null },
              },
            ],
          },
          "Payments sent; some could not be created.",
        ),
    });
    const { user } = renderPaymentFlow();

    await payWithCode(user);

    const failure = await screen.findByText(`CN-2026-001-004: ${reason}`);
    // Only the failed invoice is listed; the one sent is not reported as failed.
    expect(
      within(failure.closest("ul")!).getAllByRole("listitem"),
    ).toHaveLength(1);
    expect(screen.queryByText("Transaction Submitted")).not.toBeInTheDocument();
  });

  // The doc's "Wrong code" example: a 422 on confirm leaves the batch open, so
  // the user retries the same batch with another code.
  it("keeps the code dialog open after a wrong code and pays with the next one", async () => {
    const message = "The code you entered is incorrect.";
    const responses = [
      () => HttpResponse.json({ status: "error", message }, { status: 422 }),
      paidResult,
    ];
    const sent = usePaymentApi({ confirm: () => responses.shift()!() });
    const { user } = renderPaymentFlow();

    await payWithCode(user);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(message);
    expect(codeDialog()).toContainElement(alert);
    expect(screen.queryByText("Transaction Submitted")).not.toBeInTheDocument();

    await submitCode(user, "123456");

    expect(
      await screen.findByText("Transaction Submitted"),
    ).toBeInTheDocument();
    expect(sent.pay).toHaveLength(1);
    expect(sent.confirm).toEqual([
      { batch_id: "BATCH_1", confirm_token: "TOKEN_1", code: CODE },
      { batch_id: "BATCH_1", confirm_token: "TOKEN_1", code: "123456" },
    ]);
  });

  // The doc: "3 wrong codes expire the token (429); the batch itself expires
  // after 5 minutes (410)". The batch cannot be confirmed any more, so the user
  // starts a new one from the wallet step. The doc gives no message text for
  // these, so the test only requires the server's own message to be shown.
  it.each([
    [429, "Too many incorrect codes. Start the payment again."],
    [410, "This payment has expired. Start the payment again."],
  ])(
    "starts a new batch with a new code after a %i on confirm",
    async (status, message) => {
      const responses = [
        () => HttpResponse.json({ status: "error", message }, { status }),
        paidResult,
      ];
      const sent = usePaymentApi({ confirm: () => responses.shift()!() });
      const { user } = renderPaymentFlow();

      await payWithCode(user);

      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(codeDialog()).not.toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Payment Wallet" }),
      ).toBeInTheDocument();

      // Continuing from the wallet step asks for a new batch and code.
      await user.click(screen.getByRole("button", { name: "Continue" }));
      await user.click(
        await screen.findByRole("button", { name: "Confirm payment" }),
      );
      await submitCode(user, "654321");

      expect(
        await screen.findByText("Transaction Submitted"),
      ).toBeInTheDocument();
      expect(sent.pay).toHaveLength(2);
      expect(sent.confirm).toEqual([
        { batch_id: "BATCH_1", confirm_token: "TOKEN_1", code: CODE },
        { batch_id: "BATCH_2", confirm_token: "TOKEN_2", code: "654321" },
      ]);
    },
  );

  // The doc lists no outcome for a lost connection or a server error on
  // confirm: the payouts may or may not have gone out, so paying again could
  // pay the contractors twice.
  it.each([
    ["the connection drops", () => HttpResponse.error()],
    [
      "the server fails",
      () =>
        HttpResponse.json(
          { status: "error", message: "Server error" },
          { status: 500 },
        ),
    ],
  ])("blocks another payment when %s while confirming", async (_, confirm) => {
    const sent = usePaymentApi({ confirm });
    const { user } = renderPaymentFlow();

    await payWithCode(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Check Payments",
    );
    expect(codeDialog()).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Check Payments" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Transaction Submitted")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Confirm payment" }),
    ).toBeDisabled();

    // Going back to the wallet step must not start a new batch either.
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(
      await screen.findByRole("heading", { name: "Payment Wallet" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    // The disabled button must still be explained.
    expect(screen.getByRole("alert")).toHaveTextContent("Check Payments");

    expect(sent.pay).toHaveLength(1);
    expect(sent.confirm).toHaveLength(1);
  });
});
