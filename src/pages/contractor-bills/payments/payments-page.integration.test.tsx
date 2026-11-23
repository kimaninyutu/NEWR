import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import type {
  ContractorPayment,
  ContractorPayments,
} from "@/utils/lib/types/contractor-bills.types";
import type { InvoiceCycle } from "../invoice-cycle/invoice-cycle";
import { billPaymentPath, billsRoutes } from "../routes";
import BillsPayments from "./payments-page";

// Requests and responses follow Hiring_API.md: "Payments tab" and
// "Invoice cycle card".
const hires = "https://api.rolla.test/test-business/hires";

// Money as billMoney shows it. It formats with a no-break space, which
// Testing Library normalises to a plain one before matching.
const cad = (amount: string) => `CAD ${amount}`;

const ok = (data: unknown) =>
  HttpResponse.json({ status: "success", message: "OK", data });

const contractor = {
  hire_id: "hire_04",
  full_name: "Maya Chen",
  business_name: "Chen Design Ltd",
};
const WALLET = { account_id: "00000000-0000-4000-8000-000000000000", currency: "CAD" };

// The doc's "After the batch": one failed, one pending, one completed.
const payment = (overrides: Partial<ContractorPayment>): ContractorPayment => ({
  invoice_id: "invoice_02",
  hire_id: "hire_04",
  number: "CN-2026-001-004",
  contractor,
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
const afterTheBatch = [
  payment({}),
  payment({
    invoice_id: "invoice_04",
    number: "CN-2026-001-002",
    amount: "1200.0000",
    method: "interac",
    method_label: "Interac e-Transfer",
    wallet: WALLET,
    status: "pending",
    failure_reason: null,
    reference: "TXN-20261123-00003",
  }),
  payment({
    invoice_id: "invoice_01",
    number: "CN-2026-001-001",
    method: "interac",
    method_label: "Interac e-Transfer",
    wallet: WALLET,
    status: "completed",
    invoice_status: "paid",
    failure_reason: null,
    reference: "TXN-20261123-00002",
    paid_at: "2026-11-23T12:19:30.439Z",
  }),
];

const paymentsPage = (
  overrides: Partial<ContractorPayments> = {},
  due: Partial<ContractorPayments["summary"]["due"]> = {},
): ContractorPayments => ({
  payments: afterTheBatch,
  summary: {
    month: "2026-11",
    total_paid: [{ currency: "CAD", amount: "8650.0000" }],
    total_paid_change_percentage: null,
    pending: 1,
    failed: 1,
    due: {
      count: 1,
      totals: [{ currency: "CAD", amount: "8650.0000" }],
      overdue: 0,
      ...due,
    },
  },
  pagination: { page: 1, limit: 20, total: 3, total_pages: 1 },
  ...overrides,
});

// The doc's cycle card examples.
const readyCycle: InvoiceCycle = {
  period_start: "2026-11-09",
  period_end: "2026-11-22",
  active_contractors: 1,
  generated: false,
  invoice_count: 1,
};
const generatedCycle: InvoiceCycle = {
  period_start: "2026-10-01",
  period_end: "2026-11-30",
  active_contractors: 2,
  generated: true,
  invoice_count: 4,
};

// Serves the payments list (recording each query) and the cycle card.
function usePaymentsApi({
  payments = paymentsPage(),
  cycle = () => ok(readyCycle),
}: {
  payments?: ContractorPayments;
  cycle?: () => Response;
} = {}) {
  const queries: Record<string, string>[] = [];
  server.use(
    http.get(`${hires}/payments`, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      return ok(payments);
    }),
    http.get(`${hires}/invoice-cycle`, cycle),
  );
  return queries;
}

// Stands in for the pages the tab links to.
function Destination() {
  return <p>Now on {useLocation().pathname}</p>;
}

function renderPayments(state?: object) {
  return renderWithProviders(
    <Routes>
      <Route path={billsRoutes.payments} element={<BillsPayments />} />
      <Route path="*" element={<Destination />} />
    </Routes>,
    {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
      initialEntries: [{ pathname: billsRoutes.payments, state } as never],
    },
  );
}

// The list also renders mobile cards that CSS hides; jsdom has no CSS, so
// work in the desktop table once the payments have loaded.
async function paymentsTable() {
  await screen.findAllByText("Interac e-Transfer");
  return within(screen.getByRole("table"));
}

// A summary tile, found by its title.
const tile = (title: string) =>
  screen.getByRole("heading", { name: title }).parentElement!.parentElement!;

const threePages = paymentsPage({
  pagination: { page: 1, limit: 20, total: 60, total_pages: 3 },
});

describe("the payments list", () => {
  it("shows the month's tiles and a row per payment", async () => {
    const queries = usePaymentsApi();
    renderPayments();

    const table = await paymentsTable();
    const [failed, pending, completed] = table.getAllByRole("row").slice(1);
    expect(failed).toHaveTextContent(`Chen Design Ltd${cad("8,650.00")}CAD-Failed`);
    expect(pending).toHaveTextContent(
      `Chen Design Ltd${cad("1,200.00")}CADInterac e-TransferPending`,
    );
    expect(completed).toHaveTextContent(
      `Chen Design Ltd${cad("8,650.00")}CADInterac e-TransferCompleted`,
    );
    expect(tile("Total Paid")).toHaveTextContent(
      `Total Paid${cad("8,650.00")}2026-11`,
    );
    expect(tile("Pending Transactions")).toHaveTextContent(
      "Pending Transactions1",
    );
    expect(tile("Failed Transactions")).toHaveTextContent(
      "Failed Transactions1",
    );
    expect(queries).toEqual([{ page: "1", limit: "20" }]);
  });

  // The doc's "Failed only".
  it("asks for one status from the filter, from the first page", async () => {
    const queries = usePaymentsApi({ payments: threePages });
    const { user } = renderPayments();

    await paymentsTable();
    await user.click(screen.getByRole("button", { name: "2" }));
    await vi.waitFor(() => expect(queries.at(-1)?.page).toBe("2"));
    await user.click(screen.getByRole("button", { name: "Filter" }));
    await user.click(
      within(screen.getByRole("listbox", { name: "Payment status" })).getByRole(
        "option",
        { name: "Failed" },
      ),
    );

    expect(
      await screen.findByRole("button", { name: "Filter: Failed" }),
    ).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(queries.at(-1)).toEqual({ status: "failed", page: "1", limit: "20" }),
    );
  });

  it("searches once typing stops, from the first page", async () => {
    const queries = usePaymentsApi({ payments: threePages });
    const { user } = renderPayments();

    await paymentsTable();
    await user.click(screen.getByRole("button", { name: "2" }));
    await vi.waitFor(() => expect(queries.at(-1)?.page).toBe("2"));
    await user.type(
      screen.getByRole("textbox", { name: "Search payments" }),
      "CN-2026-001-004",
    );

    await vi.waitFor(
      () =>
        expect(queries.at(-1)).toEqual({
          search: "CN-2026-001-004",
          page: "1",
          limit: "20",
        }),
      { timeout: 2000 },
    );
    // One read for the search, not one per keystroke.
    expect(queries.filter((query) => query.search)).toHaveLength(1);
  });

  it("opens a payment's details from its row", async () => {
    usePaymentsApi();
    const { user } = renderPayments();

    const table = await paymentsTable();
    const pending = table.getByText(cad("1,200.00")).closest("tr")!;
    await user.click(
      within(pending).getByRole("button", { name: "Actions for Chen Design Ltd" }),
    );
    await user.click(screen.getByRole("menuitem", { name: "View details" }));

    expect(
      await screen.findByText(`Now on ${billPaymentPath("invoice_04")}`),
    ).toBeInTheDocument();
  });
});

describe("the invoice cycle card", () => {
  it("shows a cycle whose invoices are waiting to be generated", async () => {
    usePaymentsApi();
    const { user } = renderPayments();

    expect(await screen.findByText("Nov 9th - Nov 22nd")).toBeInTheDocument();
    expect(
      screen.getByText(
        "This cycle's invoices haven't been generated yet. Generate it for the 1 active contractor.",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Generate Invoices" }));
    expect(
      await screen.findByText(`Now on ${billsRoutes.generate}`),
    ).toBeInTheDocument();
  });

  it("shows the last issue run once the cycle is generated", async () => {
    usePaymentsApi({ cycle: () => ok(generatedCycle) });
    const { user } = renderPayments();

    expect(await screen.findByText("4 Invoices")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Invoices for Oct 1st - Nov 30th are ready to review and pay.",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pay" }));
    expect(
      await screen.findByText(`Now on ${billsRoutes.pay}`),
    ).toBeInTheDocument();
  });

  // Without a cycle the card shows the invoices due, so it must not say
  // "No invoices yet" before they have been read.
  it("keeps loading without a cycle until the invoices due are read", async () => {
    let cycleRead = false;
    let respond!: () => void;
    const answered = new Promise<void>((resolve) => (respond = resolve));
    server.use(
      http.get(`${hires}/invoice-cycle`, () => {
        cycleRead = true;
        return ok(null);
      }),
      http.get(`${hires}/payments`, async () => {
        await answered;
        return ok(paymentsPage({}, { count: 2 }));
      }),
    );
    renderPayments();

    // The cycle has answered "none" while the payments are still on their way.
    await vi.waitFor(() => expect(cycleRead).toBe(true));
    await expect(
      screen.findByText("No invoices yet", undefined, { timeout: 300 }),
    ).rejects.toThrow();
    expect(screen.getByText("Loading invoice cycle")).toBeInTheDocument();
    respond();
    expect(await screen.findByText("2 Invoices")).toBeInTheDocument();
  });

  // The doc: data is null before any cycle invoice, and the card must show
  // that as "nothing yet", not as loading.
  it("says there are no invoices yet before the first cycle", async () => {
    usePaymentsApi({
      payments: paymentsPage({ payments: [] }, { count: 0, totals: [] }),
      cycle: () => ok(null),
    });
    renderPayments();

    expect(await screen.findByText("No invoices yet")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Payment Due" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pay" })).toBeDisabled();
  });

  it("falls back to the invoices due when the cycle can't be read", async () => {
    usePaymentsApi({
      payments: paymentsPage({}, { count: 2, overdue: 1 }),
      cycle: () =>
        HttpResponse.json(
          { status: "error", message: "Server error" },
          { status: 500 },
        ),
    });
    renderPayments();

    expect(await screen.findByText("2 Invoices")).toBeInTheDocument();
    expect(screen.getByText("1 overdue")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pay" })).toBeEnabled();
  });

  it.each([
    [
      2,
      "2 invoices generated",
      "Invoices for Oct 1st - Nov 30th were created for all 2 active contractors. You can now review and pay them.",
    ],
    [
      1,
      "1 invoice generated",
      "Invoices for Oct 1st - Nov 30th were created for 1 active contractor. You can now review and pay them.",
    ],
  ])(
    "confirms %i generated invoices after the Generate screen",
    async (generated, title, message) => {
      usePaymentsApi({ cycle: () => ok(generatedCycle) });
      const { user } = renderPayments({ generated });

      expect(await screen.findByText(message)).toBeInTheDocument();
      expect(screen.getByText(title)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Done" }));
      expect(screen.queryByText(message)).not.toBeInTheDocument();
    },
  );
});
