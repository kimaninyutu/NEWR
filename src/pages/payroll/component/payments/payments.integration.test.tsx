import { delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, recordTo, rejected, type Write } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makePayment, makePayrollMetadata, makeRetryQuote } from "@/test/factories/payroll";
import type { PayrollPayment, PayrollRetryQuote } from "@/utils/lib/types/payroll.types";
import { Payments } from "./payments";

// Built from Hiring_API.md: "Payroll" → Payments tab, View a payment, Retry a
// payment and Download a receipt.

const pending = makePayment();
const failed = makePayment({
  item_id: "item_02",
  employee: { ...pending.employee, hire_id: "hire_04", full_name: "Grace Hopper" },
  status: "failed",
  failure_reason: "The payout failed at the payment provider.",
});
const completed = makePayment({
  item_id: "item_03",
  employee: { ...pending.employee, hire_id: "hire_05", full_name: "Alan Turing" },
  method: "ach",
  amount: "500.0000",
  currency: "USD",
  status: "completed",
  run: { ...pending.run, pay_date: "2027-02-28" },
});

const summary = {
  month: "2026-11",
  total_paid: [
    { currency: "CAD", amount: "9120.0000" },
    { currency: "USD", amount: "500.0000" },
  ],
  pending: 2,
  failed: 1,
};

/** Grace's retry, paid from the CAD wallet with its payout fee. */
const retryQuote = makeRetryQuote({
  payment: { ...makeRetryQuote().payment, item_id: "item_02" },
});
/** The CAD wallet is short: the retry is converted from the USD wallet. */
const convertedRetryQuote: PayrollRetryQuote = {
  ...retryQuote,
  payout: { ...retryQuote.payout, wallet: { ...retryQuote.payout.wallet, balance: "0.0000" } },
  conversion: {
    from_wallet: { account_id: "wallet_usd", currency: "USD", balance: "10000.0000", status: "active" },
    rate: 1.35,
    display_rate: 1.35,
    is_inverse: false,
    converted: "9121.5000",
    amount: "6756.6667",
    fx_fee: "33.7833",
    total: "6790.4500",
  },
};

const serveRetryQuote = (quote: PayrollRetryQuote) =>
  server.use(http.get(`${payroll}/payments/item_02/retry-quote`, () => ok(quote)));

/** Serves the tab and Grace's retry quote, recording each list query. */
function servePayments(
  payments: PayrollPayment[] = [pending, failed, completed],
  pagination = { page: 1, limit: 20, total: payments.length, total_pages: 1 },
  monthSummary = summary,
) {
  const reads = { list: [] as URLSearchParams[] };
  serveRetryQuote(retryQuote);
  server.use(
    http.get(`${payroll}/payments`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      reads.list.push(query);
      return ok({
        summary: monthSummary,
        payments,
        pagination: { ...pagination, page: Number(query.get("page")) },
      });
    }),
  );
  return reads;
}

const renderPayments = () =>
  renderWithProviders(<Payments />, { preloadedState: { business: makeBusinessState() } });

const card = (label: string) => screen.getByText(label).closest("article")!;

const openMenu = async (
  user: ReturnType<typeof renderPayments>["user"],
  employee: string,
) => user.click(await screen.findByRole("button", { name: `Actions for ${employee}` }));

// Status names and the status filters come from the payroll metadata.
beforeEach(() => {
  server.use(http.get(`${payroll}/metadata`, () => ok(makePayrollMetadata())));
});

describe("Payments tab", () => {
  it("sums this month's paid payouts and counts the pending and failed ones", async () => {
    servePayments();
    renderPayments();

    await screen.findByText("Ada Lovelace");
    const paid = card("Total Paid");
    expect(paid).toHaveTextContent("$9,120.00");
    expect(paid).toHaveTextContent("$500.00");
    expect(paid).toHaveTextContent("Runs processed in November 2026 (UTC)");
    // Two currencies fit on the tile: nothing more to open.
    expect(within(paid).queryByRole("button")).not.toBeInTheDocument();
    expect(card("Pending Transactions")).toHaveTextContent("2");
    expect(card("Failed Transactions")).toHaveTextContent("1");
  });

  it("shows two currencies on the tile and lists every one in a popup", async () => {
    servePayments(undefined, undefined, {
      ...summary,
      total_paid: [
        { currency: "USD", amount: "5000.0000" },
        { currency: "JPY", amount: "600000.0000" },
        { currency: "CAD", amount: "2000.0000" },
        { currency: "NGN", amount: "150000.0000" },
      ],
    });
    const { user } = renderPayments();

    await screen.findByText("Ada Lovelace");
    const paid = card("Total Paid");
    expect(paid).toHaveTextContent("5,000.00");
    expect(paid).toHaveTextContent("600,000.00");
    expect(paid).not.toHaveTextContent("2,000.00");
    await user.click(within(paid).getByRole("button", { name: "+ 2 more currencies" }));

    const popup = screen.getByRole("heading", { name: "Total Paid" }).closest("section")!;
    expect(popup).toHaveTextContent("Runs processed in November 2026 (UTC)");
    for (const amount of ["5,000.00", "600,000.00", "2,000.00", "150,000.00"])
      expect(popup).toHaveTextContent(amount);
  });

  it("keeps the tiles and the page numbers while another page loads", async () => {
    servePayments([pending], { page: 1, limit: 20, total: 45, total_pages: 3 });
    const { user } = renderPayments();

    await screen.findByText("Ada Lovelace");
    server.use(http.get(`${payroll}/payments`, () => delay("infinite")));
    await user.click(screen.getByRole("button", { name: "2" }));

    expect(await screen.findByRole("status", { name: "Loading payments" })).toBeInTheDocument();
    expect(card("Total Paid")).toHaveTextContent("$9,120.00");
    expect(card("Pending Transactions")).toHaveTextContent("2");
    expect(screen.queryByRole("status", { name: "Loading payment summary" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
  });

  it("keeps the page numbers when a page fails, so another can be picked", async () => {
    servePayments([pending], { page: 1, limit: 20, total: 45, total_pages: 3 });
    const { user } = renderPayments();

    await screen.findByText("Ada Lovelace");
    server.use(http.get(`${payroll}/payments`, () => rejected(500, "Something went wrong.")));
    await user.click(screen.getByRole("button", { name: "2" }));

    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
  });

  it("lists each payout with its pay date, twenty to a page", async () => {
    const reads = servePayments();
    renderPayments();

    const row = (await screen.findByText("Ada Lovelace")).closest("tr")!;
    expect(row).toHaveTextContent("31/01/27");
    expect(row).toHaveTextContent("$9,120.00");
    expect(row).toHaveTextContent("CAD");
    expect(row).toHaveTextContent("Interac");
    expect(row).toHaveTextContent("Pending");
    const usd = screen.getByText("Alan Turing").closest("tr")!;
    expect(usd).toHaveTextContent("28/02/27");
    expect(usd).toHaveTextContent("ACH");
    expect(usd).toHaveTextContent("Completed");
    expect(reads.list[0].get("page")).toBe("1");
    expect(reads.list[0].get("limit")).toBe("20");
  });

  it("shimmers the tiles and the table until the payouts arrive", async () => {
    server.use(http.get(`${payroll}/payments`, () => delay("infinite")));
    renderPayments();

    expect(await screen.findByRole("status", { name: "Loading payments" })).toBeInTheDocument();
    // The header and five shimmer rows, however many a page holds.
    expect(screen.getAllByRole("row")).toHaveLength(6);
    expect(screen.getByRole("status", { name: "Loading payment summary" })).toBeInTheDocument();
    for (const text of ["Total Paid", "Pending Transactions", "Failed Transactions", "—"])
      expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it("searches employees once typing stops, filters by status and pages", async () => {
    const reads = servePayments([pending], { page: 1, limit: 20, total: 45, total_pages: 3 });
    const { user } = renderPayments();

    await screen.findByText("Ada Lovelace");
    await user.click(screen.getByRole("button", { name: "2" }));
    await waitFor(() => expect(reads.list.at(-1)?.get("page")).toBe("2"));

    await user.type(screen.getByPlaceholderText("Search employee"), "Ada");
    await waitFor(() => expect(reads.list.at(-1)?.get("search")).toBe("Ada"));
    expect(reads.list.at(-1)?.get("page")).toBe("1");
    expect(reads.list.map((query) => query.get("search")).filter(Boolean)).toEqual(["Ada"]);

    await user.click(screen.getByRole("button", { name: "Filter" }));
    const statuses = screen.getByRole("listbox", { name: "Filter by status" });
    await user.click(within(statuses).getByRole("option", { name: "Failed" }));
    expect(screen.getByRole("button", { name: "Filter: Failed" })).toBeInTheDocument();
    await waitFor(() => expect(reads.list.at(-1)?.get("status")).toBe("failed"));
  });

  it("says so when no payout matches", async () => {
    servePayments([]);
    renderPayments();

    expect(await screen.findByText("No payments found")).toBeInTheDocument();
    // The picture is decoration: screen readers hear only the text.
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("offers retry on failed payouts and the receipt on completed ones", async () => {
    servePayments();
    const { user } = renderPayments();

    await openMenu(user, "Ada Lovelace");
    expect(screen.getByRole("button", { name: "View Payment" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry Payment" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Download Receipt" })).not.toBeInTheDocument();

    await openMenu(user, "Grace Hopper");
    expect(screen.getByRole("button", { name: "Retry Payment" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Download Receipt" })).not.toBeInTheDocument();

    await openMenu(user, "Alan Turing");
    expect(screen.getByRole("button", { name: "Download Receipt" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry Payment" })).not.toBeInTheDocument();
  });

  it("shows a payout's details, why it failed and the pay behind it", async () => {
    servePayments();
    server.use(http.get(`${payroll}/payments/item_02`, () => ok({ payment: failed })));
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "View Payment" }));

    const details = within(
      (await screen.findByRole("heading", { name: "Payment Details" })).closest("section")!,
    );
    expect(await details.findByText("TXN-20261123-00001")).toBeInTheDocument();
    expect(details.getByText("Grace Hopper")).toBeInTheDocument();
    expect(details.getByText("Monthly payroll")).toBeInTheDocument();
    expect(details.getByText("01/01/27 - 31/01/27")).toBeInTheDocument();
    expect(details.getByText("The payout failed at the payment provider.")).toBeInTheDocument();
    expect(details.getByText("Salary")).toBeInTheDocument();
    expect(details.getByText("Income tax withheld")).toBeInTheDocument();
    expect(details.getByText("Net Pay").parentElement).toHaveTextContent("CA$9,120.00");
  });

  it("retries a failed payout and reads the tab again", async () => {
    const reads = servePayments();
    const writes: Write[] = [];
    server.use(
      http.post(
        `${payroll}/payments/item_02/retry`,
        recordTo(writes, { payment: { ...failed, status: "pending" } }),
      ),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));

    // The quote shows what the retry debits before it is sent.
    const dialog = (await screen.findByText("Payout fee")).closest("section")!;
    expect(within(dialog).getByText("Payout fee").parentElement).toHaveTextContent("$1.50");
    expect(within(dialog).getByText("Total from your CAD wallet").parentElement).toHaveTextContent(
      "$9,121.50",
    );
    expect(dialog).not.toHaveTextContent("Converted");
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Payment Retried")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "payments/item_02/retry" }]);
    // Read again at once, however the confirmation is closed.
    await waitFor(() => expect(reads.list).toHaveLength(2));
  });

  it("shows the conversion when the payout's wallet is short", async () => {
    servePayments();
    serveRetryQuote(convertedRetryQuote);
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));

    const dialog = (await screen.findByText("FX fee")).closest("section")!;
    expect(dialog).toHaveTextContent("Converted from your USD wallet at 1 USD = 1.35 CAD");
    expect(within(dialog).getByText("FX fee").parentElement).toHaveTextContent("$33.78");
    expect(within(dialog).getByText("Total from your USD wallet").parentElement).toHaveTextContent(
      "$6,790.45",
    );
    // All of it is converted, so nothing comes from the CAD wallet.
    expect(within(dialog).queryByText("From your CAD wallet")).not.toBeInTheDocument();
  });

  it("shows what the payout's wallet still pays when only part is converted", async () => {
    servePayments();
    serveRetryQuote({
      ...convertedRetryQuote,
      conversion: {
        ...convertedRetryQuote.conversion!,
        converted: "6121.5000",
        amount: "4534.4444",
        fx_fee: "22.6722",
        total: "4557.1166",
      },
    });
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));

    const dialog = (await screen.findByText("FX fee")).closest("section")!;
    expect(within(dialog).getByText("From your CAD wallet").parentElement).toHaveTextContent("$3,000.00");
    expect(within(dialog).getByText("Total from your USD wallet").parentElement).toHaveTextContent(
      "$4,557.12",
    );
  });

  it("keeps Retry off until the quote arrives, and reads a failed quote again", async () => {
    servePayments();
    let quotes = 0;
    server.use(
      http.get(`${payroll}/payments/item_02/retry-quote`, () => {
        quotes++;
        return quotes === 1 ? rejected(422, "This payment can no longer be retried.") : ok(retryQuote);
      }),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This payment can no longer be retried.",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Payout fee")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
  });

  it("says the payout is already being retried when another retry got there first", async () => {
    const reads = servePayments();
    server.use(
      http.post(`${payroll}/payments/item_02/retry`, () =>
        rejected(409, "This payment is already being retried."),
      ),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));
    await screen.findByText("Payout fee");
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Retry in Progress")).toBeInTheDocument();
    expect(screen.getByText("This payment is already being retried.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await waitFor(() => expect(reads.list).toHaveLength(2));
  });

  it("keeps the retry dialog with the API's reason when it is refused, and reads the tab again", async () => {
    const reads = servePayments();
    server.use(
      http.post(`${payroll}/payments/item_02/retry`, () =>
        rejected(422, "Neither wallet can cover this payment."),
      ),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));
    await screen.findByText("Payout fee");
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Neither wallet can cover this payment.",
    );
    expect(screen.queryByText("Payment Retried")).not.toBeInTheDocument();
    // The payout may have changed since the list was read.
    await waitFor(() => expect(reads.list).toHaveLength(2));
  });

  it("reads the tab again when a retry's outcome is unknown, and does not send it twice", async () => {
    const reads = servePayments();
    let retries = 0;
    server.use(
      http.post(`${payroll}/payments/item_02/retry`, () => {
        retries++;
        return rejected(504, "Gateway timeout");
      }),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));
    await screen.findByText("Payout fee");
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/We could not confirm the result/);
    await waitFor(() => expect(reads.list).toHaveLength(2));
    // The payout may have gone out: the dialog does not send another.
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(retries).toBe(1);
  });

  /** jsdom cannot open tabs: a stand-in for the tab the click opens. */
  function stubNewTab() {
    const tab = { opener: {} as unknown, location: { href: "" }, close: vi.fn() };
    const open = vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    return { tab, open };
  }

  it("opens the receipt tab within the click, then points it at the receipt", async () => {
    const url = "https://files.rolla.test/receipts/item_03.pdf";
    servePayments();
    let answer: (() => void) | undefined;
    server.use(
      http.get(`${payroll}/payments/item_03/receipt`, async () => {
        await new Promise<void>((resolve) => (answer = resolve));
        return ok({ url, expires_at: "2026-11-23T12:34:23.208Z" });
      }),
    );
    const { tab, open } = stubNewTab();
    const { user } = renderPayments();

    await openMenu(user, "Alan Turing");
    await user.click(screen.getByRole("button", { name: "Download Receipt" }));

    // Opened as part of the click, before the link arrives, so popup blockers allow it.
    expect(open).toHaveBeenCalledWith("", "_blank");
    expect(tab.opener).toBeNull();
    await waitFor(() => expect(answer).toBeDefined());
    answer!();
    await waitFor(() => expect(tab.location.href).toBe(url));
    expect(tab.close).not.toHaveBeenCalled();
  });

  it("says so when the browser blocks the receipt tab", async () => {
    servePayments();
    const receipts: string[] = [];
    server.use(
      http.get(`${payroll}/payments/item_03/receipt`, ({ request }) => {
        receipts.push(request.url);
        return ok({ url: "https://files.rolla.test/receipts/item_03.pdf" });
      }),
    );
    vi.spyOn(window, "open").mockReturnValue(null);
    const { user } = renderPayments();

    await openMenu(user, "Alan Turing");
    await user.click(screen.getByRole("button", { name: "Download Receipt" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/allow pop-ups/i);
    expect(receipts).toHaveLength(0);
  });

  it("closes the receipt tab and shows why the receipt is not available yet", async () => {
    const message = "The receipt is available once the payment has completed.";
    servePayments();
    server.use(http.get(`${payroll}/payments/item_03/receipt`, () => rejected(409, message)));
    const { tab } = stubNewTab();
    const { user } = renderPayments();

    await openMenu(user, "Alan Turing");
    await user.click(screen.getByRole("button", { name: "Download Receipt" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(tab.close).toHaveBeenCalled();
  });
});
