import { delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makePayrollMetadata, makeSchedule, makeTotals } from "@/test/factories/payroll";
import type {
  PayrollReportMonth,
  PayrollRunListItem,
  PayrollScheduleDetail,
} from "@/utils/lib/types/payroll.types";
import { PayrollOverview } from "./payroll-overview";

// Built from Hiring_API.md: "Payroll" → schedules, Pay run history and
// Reports summary, and the hiring API's hires list for its counts. There is no
// Overview endpoint.

const api = "https://api.rolla.test/test-business";

const monthly = makeSchedule();
const weekly = makeSchedule({
  schedule_id: "sched_02",
  name: "Weekly contractors",
  employee_count: 3,
  next_run: {
    ...makeSchedule().next_run!,
    run_id: "run_09",
    period_start: "2027-02-20",
    period_end: "2027-02-26",
    pay_date: "2027-02-26",
    cut_off_date: "2027-02-24",
    cut_off_at: "2027-02-24T17:00:00.000Z",
  },
});

const month = (
  key: string,
  currency: string,
  totals: Partial<PayrollReportMonth> = {},
): PayrollReportMonth => ({ ...makeTotals(), month: key, currency, runs: 1, ...totals });

const reports = {
  year: 2027,
  currencies: ["CAD", "USD"],
  months: [
    month("2027-01", "CAD", {
      benefits: "80.0000",
      tax: "1000.0000",
      deductions: "50.0000",
      net: "8000.0000",
      total_cost: "9000.0000",
    }),
    month("2027-02", "CAD", {
      runs: 2,
      benefits: "80.0000",
      tax: "1200.0000",
      deductions: "50.0000",
      net: "8870.0000",
      total_cost: "10360.0000",
    }),
    month("2027-02", "USD", {
      benefits: "0.0000",
      tax: "150.0000",
      deductions: "50.0000",
      net: "1000.0000",
      total_cost: "1200.0000",
    }),
  ],
};

const historyRun: PayrollRunListItem = {
  ...makeSchedule().next_run!,
  schedule: { schedule_id: "sched_01", name: "Monthly payroll" },
  can_reopen: false,
};

/** Serves every Overview read and records the history queries. */
function serveOverview(schedules: PayrollScheduleDetail[] = [monthly, weekly]) {
  const queries = { runs: [] as URLSearchParams[], reportYears: [] as string[] };
  server.use(
    http.get(`${payroll}/schedules`, () => ok({ schedules })),
    http.get(`${payroll}/runs`, ({ request }) => {
      queries.runs.push(new URL(request.url).searchParams);
      return ok({
        runs: [historyRun],
        pagination: { page: 1, limit: 5, total: 1, total_pages: 1 },
      });
    }),
    http.get(`${payroll}/reports/summary`, ({ request }) => {
      queries.reportYears.push(new URL(request.url).searchParams.get("year") ?? "");
      return ok(reports);
    }),
    http.get(`${api}/hires`, () =>
      ok({ hires: [], counts: { active: 12 }, pagination: { page: 1, limit: 1, total: 12 } }),
    ),
  );
  return queries;
}

/** The main currency comes from the payroll settings' wallet, which the Payroll page reads. */
const renderOverview = (mainCurrency = "CAD") => {
  const onOpenPayRuns = vi.fn();
  const view = renderWithProviders(
    <PayrollOverview mainCurrency={mainCurrency} onOpenPayRuns={onOpenPayRuns} />,
    { preloadedState: { business: makeBusinessState() } },
  );
  return { ...view, onOpenPayRuns };
};

const card = (label: string) => screen.getByText(label).closest("article")!;

// Status names and the status filters come from the payroll metadata.
beforeEach(() => {
  server.use(http.get(`${payroll}/metadata`, () => ok(makePayrollMetadata())));
});

describe("Payroll Overview", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 1, 20, 12, 0));
  });
  afterEach(() => vi.useRealTimers());

  it("shimmers each section in its own shape until its data arrives", async () => {
    server.use(
      http.get(`${payroll}/schedules`, () => delay("infinite")),
      http.get(`${payroll}/runs`, () => delay("infinite")),
      http.get(`${payroll}/reports/summary`, () => delay("infinite")),
      http.get(`${api}/hires`, () => delay("infinite")),
    );
    renderOverview();

    for (const section of [
      "Loading payroll summary",
      "Loading upcoming pay run",
      "Loading upcoming pay days",
      "Loading recent pay runs",
    ])
      expect(await screen.findByRole("status", { name: section })).toBeInTheDocument();
    // Every card is shimmer from edge to edge: no labels, figures or placeholders.
    for (const text of [
      "Current Period",
      "Active Workforce",
      "Total Deduction",
      "Total Net Pay",
      "Upcoming Pay Run",
      "Upcoming Pay Days",
      "Days",
      "—",
    ])
      expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it("shows each section as soon as its own data arrives", async () => {
    serveOverview();
    server.use(http.get(`${payroll}/reports/summary`, () => delay("infinite")));
    renderOverview();

    expect(
      await screen.findByRole("heading", { name: "February 2027 - Weekly contractors" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading payroll summary" })).toBeInTheDocument();
  });

  it("sums this month's payroll in the main currency", async () => {
    const queries = serveOverview();
    renderOverview();

    await screen.findByText("February 2027");
    const period = card("Current Period");
    await waitFor(() => expect(period).toHaveTextContent("3 pay runs"));
    expect(queries.reportYears).toEqual(["2027"]);
    expect(period).toHaveTextContent("$10,360.00");
    // Part of this month against all of last month says nothing, so there is no comparison.
    expect(screen.queryByText(/vs last month/)).not.toBeInTheDocument();

    const deductions = card("Total Deduction");
    expect(deductions).toHaveTextContent("$1,330.00");
    expect(deductions).toHaveTextContent("+ US$200.00 USD");
    expect(deductions).toHaveTextContent("Benefits • Tax • Deductions");

    const net = card("Total Net Pay");
    expect(net).toHaveTextContent("$8,870.00");
    expect(net).toHaveTextContent("+ US$1,000.00 USD");
  });

  it("leads with the main currency even when another paid more", async () => {
    serveOverview();
    renderOverview("USD");

    await screen.findByText("February 2027");
    const net = card("Total Net Pay");
    await waitFor(() => expect(net).toHaveTextContent("+ $8,870.00 CAD"));
    expect(net).toHaveTextContent("$1,000.00");
    expect(net).not.toHaveTextContent("USD");
  });

  it("shows the main currency at zero when only other currencies paid this month", async () => {
    serveOverview();
    renderOverview("GBP");

    await screen.findByText("February 2027");
    const net = card("Total Net Pay");
    await waitFor(() => expect(net).toHaveTextContent("+ $8,870.00 CAD"));
    expect(net).toHaveTextContent("£0.00");
    expect(net).toHaveTextContent("+ US$1,000.00 USD");
    expect(card("Current Period")).toHaveTextContent("3 pay runs");
  });

  it("counts active hires and who is on a pay schedule", async () => {
    serveOverview();
    renderOverview();

    const workforce = await screen.findByText("Active Workforce");
    await waitFor(() => expect(workforce.closest("article")).toHaveTextContent("12"));
    expect(workforce.closest("article")).toHaveTextContent("4 on pay schedules");
  });

  it("reads only this year's report, even in January", async () => {
    vi.setSystemTime(new Date(2027, 0, 10, 9, 0));
    const queries = serveOverview();
    renderOverview();

    await screen.findByText("January 2027");
    await waitFor(() => expect(queries.reportYears).toEqual(["2027"]));
  });

  it("counts down to the cut-off of the run paid first", async () => {
    vi.setSystemTime(new Date("2027-02-20T12:00:00Z"));
    serveOverview();
    renderOverview();

    expect(
      await screen.findByRole("heading", { name: "February 2027 - Weekly contractors" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/before February 24th/)).toBeInTheDocument();
    const countdown = within(screen.getByRole("region", { name: "Cut-Off Period" }));
    expect(countdown.getByText("Days").previousSibling).toHaveTextContent("4");
    expect(countdown.getByText("Hours").previousSibling).toHaveTextContent("5");
    expect(countdown.getByText("Minutes").previousSibling).toHaveTextContent("0");
  });

  it("warns once the cut-off has passed, even on the cut-off day", async () => {
    vi.setSystemTime(new Date("2027-02-24T17:30:00Z"));
    serveOverview();
    renderOverview();

    expect(
      await screen.findByText("Cut-off passed — process now so pay isn't late"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Cut-Off Period" })).not.toBeInTheDocument();
  });

  it("warns when the pay date has passed", async () => {
    serveOverview([
      makeSchedule({ next_run: { ...makeSchedule().next_run!, overdue: true } }),
    ]);
    renderOverview();

    expect(await screen.findByText("Pay date passed — process this pay run now.")).toBeInTheDocument();
  });

  it("points to Pay Runs when nothing is coming up", async () => {
    serveOverview([makeSchedule({ status: "incomplete", next_run: null })]);
    const { user, onOpenPayRuns } = renderOverview();

    expect(await screen.findByText("No upcoming pay run")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Go to Pay Runs" }));
    expect(onOpenPayRuns).toHaveBeenCalled();
  });

  it("lists upcoming pay days by date and opens Pay Runs from them", async () => {
    serveOverview();
    const { user, onOpenPayRuns } = renderOverview();

    const payDays = (await screen.findByRole("heading", { name: "Upcoming Pay Days" })).closest(
      "aside",
    )!;
    await waitFor(() => expect(within(payDays).getAllByRole("button")).toHaveLength(2));
    const [first, second] = within(payDays).getAllByRole("button");
    expect(first).toHaveTextContent("Weekly contractors3 EmployeesFebruary 26th");
    expect(second).toHaveTextContent("Monthly payroll1 EmployeeFebruary 28th");
    await user.click(first);
    expect(onOpenPayRuns).toHaveBeenCalled();
  });

  it("shows the latest five pay runs, searches and filters them, and opens the rest", async () => {
    const queries = serveOverview();
    const { user, onOpenPayRuns } = renderOverview();

    const row = (await screen.findByText("01/02/27 - 28/02/27")).closest("tr")!;
    expect(row).toHaveTextContent("Monthly payroll");
    expect(row).toHaveTextContent("28/02/27");
    expect(row).toHaveTextContent("Scheduled");
    expect(queries.runs[0].get("limit")).toBe("5");

    await user.type(screen.getByPlaceholderText("Search pay run"), "Weekly");
    await waitFor(() => expect(queries.runs.at(-1)?.get("search")).toBe("Weekly"));
    await user.click(screen.getByRole("button", { name: "Filter" }));
    const statuses = screen.getByRole("listbox", { name: "Filter by status" });
    await user.click(within(statuses).getByRole("option", { name: "Cancelled" }));
    expect(screen.getByRole("button", { name: "Filter: Cancelled" })).toBeInTheDocument();
    await waitFor(() => expect(queries.runs.at(-1)?.get("status")).toBe("cancelled"));

    await user.click(screen.getByRole("button", { name: "View all" }));
    expect(onOpenPayRuns).toHaveBeenCalled();
  });

  it("searches pay runs once typing stops", async () => {
    const queries = serveOverview();
    const { user } = renderOverview();

    await screen.findByText("01/02/27 - 28/02/27");
    await user.type(screen.getByPlaceholderText("Search pay run"), "Weekly");
    expect(screen.getByRole("status", { name: "Loading recent pay runs" })).toBeInTheDocument();

    await waitFor(() => expect(queries.runs.at(-1)?.get("search")).toBe("Weekly"));
    const searches = queries.runs.map((query) => query.get("search")).filter(Boolean);
    expect(searches).toEqual(["Weekly"]);
  });

  it("shimmers the recent pay runs table until they arrive", async () => {
    serveOverview();
    server.use(http.get(`${payroll}/runs`, () => delay("infinite")));
    renderOverview();

    expect(
      await screen.findByRole("status", { name: "Loading recent pay runs" }),
    ).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("aria-busy", "true");
    expect(within(table).getByRole("columnheader", { name: "Pay Cycle" })).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(6);
    expect(within(table).queryByText("Monthly payroll")).not.toBeInTheDocument();
  });
});
