import { delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, recordTo, rejected, type Write } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makePayment } from "@/test/factories/payroll";
import type { PayrollPayment } from "@/utils/lib/types/payroll.types";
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

/** Serves the tab, recording each list query. */
function servePayments(
  payments: PayrollPayment[] = [pending, failed, completed],
  pagination = { page: 1, limit: 20, total: payments.length, total_pages: 1 },
) {
  const reads = { list: [] as URLSearchParams[] };
  server.use(
    http.get(`${payroll}/payments`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      reads.list.push(query);
      return ok({
        summary,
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

describe("Payments tab", () => {
  it("sums this month's paid payouts and counts the pending and failed ones", async () => {
    servePayments();
    renderPayments();

    await screen.findByText("Ada Lovelace");
    const paid = card("Total Paid");
    expect(paid).toHaveTextContent("$9,120.00");
    expect(paid).toHaveTextContent("+ $500.00 USD");
    expect(paid).toHaveTextContent("November 2026");
    expect(card("Pending Transactions")).toHaveTextContent("2");
    expect(card("Failed Transactions")).toHaveTextContent("1");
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

    await user.selectOptions(screen.getByLabelText("Filter by status"), "Failed");
    await waitFor(() => expect(reads.list.at(-1)?.get("status")).toBe("failed"));
  });

  it("says so when no payout matches", async () => {
    servePayments([]);
    renderPayments();

    expect(await screen.findByText("No payments found")).toBeInTheDocument();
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
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Payment Retried")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "payments/item_02/retry" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.list).toHaveLength(2));
  });

  it("keeps the retry dialog with the API's reason when it is refused", async () => {
    servePayments();
    server.use(
      http.post(`${payroll}/payments/item_02/retry`, () =>
        rejected(422, "Neither wallet can cover this payment."),
      ),
    );
    const { user } = renderPayments();

    await openMenu(user, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Retry Payment" }));
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Neither wallet can cover this payment.",
    );
    expect(screen.queryByText("Payment Retried")).not.toBeInTheDocument();
  });

  it("opens a completed payout's receipt in a new tab", async () => {
    const url = "https://files.rolla.test/receipts/item_03.pdf";
    servePayments();
    server.use(
      http.get(`${payroll}/payments/item_03/receipt`, () =>
        ok({ url, expires_at: "2026-11-23T12:34:23.208Z" }),
      ),
    );
    // jsdom cannot open a new tab, so the link's click is observed instead.
    const opened: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      opened.push(this);
    });
    const { user } = renderPayments();

    await openMenu(user, "Alan Turing");
    await user.click(screen.getByRole("button", { name: "Download Receipt" }));

    await waitFor(() => expect(opened).toHaveLength(1));
    expect(opened[0]).toHaveAttribute("href", url);
    expect(opened[0]).toHaveAttribute("target", "_blank");
  });

  it("shows why the receipt is not available yet", async () => {
    const message = "The receipt is available once the payment has completed.";
    servePayments();
    server.use(http.get(`${payroll}/payments/item_03/receipt`, () => rejected(409, message)));
    const { user } = renderPayments();

    await openMenu(user, "Alan Turing");
    await user.click(screen.getByRole("button", { name: "Download Receipt" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
