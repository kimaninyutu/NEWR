import { HttpResponse, delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, rejected } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makeRunListItem, makeSchedule, makeTotals } from "@/test/factories/payroll";
import type {
  PayrollReportsSummary,
  PayrollRunListItem,
} from "@/utils/lib/types/payroll.types";
import { PayrollReports } from "./payroll-reports";

// Built from Hiring_API.md: "Payroll" → Reports summary, Pay run history and
// Payroll register (CSV). Tax Filing, Pension and Variance are not available yet.

const totals = makeTotals();

const summary: PayrollReportsSummary = {
  year: 2027,
  currencies: ["CAD", "USD"],
  months: [
    { ...totals, month: "2027-01", currency: "CAD", runs: 1 },
    { ...totals, month: "2027-01", currency: "USD", runs: 1 },
  ],
  departments: [
    { ...totals, currency: "CAD", department: "Engineering", employee_count: 2, total_cost: "15000.0000" },
    { ...totals, currency: "CAD", department: "Design", employee_count: 1, total_cost: "5000.0000" },
    { ...totals, currency: "USD", department: "Sales", employee_count: 1, total_cost: "1600.0000" },
  ],
  totals: [
    { ...totals, currency: "USD", runs: 1, employee_count: 1, total_cost: "1600.0000" },
    { ...totals, currency: "CAD", runs: 1, employee_count: 3, total_cost: "20000.0000" },
  ],
};

const paidRun = makeRunListItem({
  run_id: "run_01",
  period_start: "2027-01-01",
  period_end: "2027-01-31",
  pay_date: "2027-01-31",
  status: "completed",
});
const upcomingRun = makeRunListItem();
const cancelledRun = makeRunListItem({ run_id: "run_00", status: "cancelled" });

const register = [
  "employee,email,job_title,department,status,gross,benefits,tax,deductions,employer_contribution,net,total_cost,payment_method,payment_status,currency",
  "Ada Lovelace,ada@example.com,Backend Engineer,Engineering,included,10400.0000,80.0000,1200.0000,0.0000,160.0000,9120.0000,10560.0000,interac,completed,CAD",
].join("\n");

/** A schedule paid from a wallet in `currency`. */
const fundedIn = (currency: string, schedule_id = `sched_${currency}`) =>
  makeSchedule({
    schedule_id,
    wallet: { account_id: `wallet_${currency}`, currency, balance: "0", status: "active" },
  });

/**
 * Serves the summary (any year), recording the years asked for, and the
 * schedules whose wallets say which currency is the business's main one.
 */
function serveReports(data: PayrollReportsSummary = summary, schedules = [fundedIn("CAD")]) {
  const years: string[] = [];
  server.use(
    http.get(`${payroll}/schedules`, () => ok({ schedules })),
    http.get(`${payroll}/reports/summary`, ({ request }) => {
      years.push(new URL(request.url).searchParams.get("year") ?? "");
      return ok(data);
    }),
  );
  return years;
}

const serveRuns = (runs: PayrollRunListItem[] = [paidRun, upcomingRun, cancelledRun]) =>
  server.use(
    http.get(`${payroll}/runs`, () =>
      ok({ runs, pagination: { page: 1, limit: 50, total: runs.length, total_pages: 1 } }),
    ),
  );

const renderReports = () =>
  renderWithProviders(<PayrollReports />, { preloadedState: { business: makeBusinessState() } });

const departments = () =>
  within(screen.getByRole("list", { name: "Department shares" }));

describe("Payroll Reports", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 1, 20, 12, 0));
  });
  afterEach(() => vi.useRealTimers());

  it("charts this year in the business's main wallet currency", async () => {
    const years = serveReports();
    renderReports();

    const currency = await screen.findByLabelText("Report currency");
    expect(currency).toHaveValue("CAD");
    expect(within(currency).getAllByRole("option").map((option) => option.textContent)).toEqual([
      "CAD",
      "USD",
    ]);
    expect(years).toEqual(["2027"]);
    expect(screen.getAllByText("(CAD)")).toHaveLength(2);
    expect(screen.getByText("Total Cost")).toBeInTheDocument();
    expect(screen.getByText("Net Pay")).toBeInTheDocument();
    expect(departments().getByText("Engineering").parentElement).toHaveTextContent("75%");
    expect(departments().getByText("Design").parentElement).toHaveTextContent("25%");
  });

  it("starts on the main wallet's currency even when another one cost more", async () => {
    serveReports(summary, [fundedIn("USD", "a"), fundedIn("USD", "b"), fundedIn("CAD")]);
    renderReports();

    expect(await screen.findByLabelText("Report currency")).toHaveValue("USD");
    expect(screen.getAllByText("(USD)")).toHaveLength(2);
  });

  it("switches every chart to another currency", async () => {
    serveReports();
    const { user } = renderReports();

    await user.selectOptions(await screen.findByLabelText("Report currency"), "USD");

    expect(screen.getAllByText("(USD)")).toHaveLength(2);
    expect(departments().getByText("Sales").parentElement).toHaveTextContent("100%");
    expect(departments().queryByText("Engineering")).not.toBeInTheDocument();
  });

  it("reads last year's report", async () => {
    const years = serveReports();
    const { user } = renderReports();

    await user.selectOptions(await screen.findByLabelText("Report year"), "Last Year");

    await waitFor(() => expect(years).toEqual(["2027", "2026"]));
  });

  it("has no currency picker when the business pays in one currency", async () => {
    serveReports({
      ...summary,
      currencies: ["CAD"],
      totals: [summary.totals[1]],
    });
    renderReports();

    expect(await screen.findAllByText("(CAD)")).toHaveLength(2);
    expect(screen.queryByLabelText("Report currency")).not.toBeInTheDocument();
  });

  it("shows each chart, empty and pulsing, until the report arrives", async () => {
    server.use(http.get(`${payroll}/reports/summary`, () => delay("infinite")));
    renderReports();

    expect(
      await screen.findByRole("status", { name: "Loading payroll reports" }),
    ).toBeInTheDocument();
    for (const title of [
      "Monthly Payroll Trend",
      "Department Payroll Cost",
      "Tax and Deductions Breakdown",
    ])
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByText("Total Cost")).toBeInTheDocument();
    expect(screen.getByText("Gross")).toBeInTheDocument();
    expect(screen.getByText("Deductions")).toBeInTheDocument();
    expect(screen.queryByText(/^\(/)).not.toBeInTheDocument();
  });

  it("keeps the charts, at zero, when nothing was paid that year", async () => {
    serveReports({ ...summary, currencies: [], months: [], departments: [], totals: [] });
    renderReports();

    expect(await screen.findByText("No department costs in 2027.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Monthly Payroll Trend" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tax and Deductions Breakdown" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Loading payroll reports" })).not.toBeInTheDocument();
  });

  it("lists only the reports the API has", async () => {
    serveReports();
    renderReports();

    const reports = (await screen.findByRole("heading", { name: "Available Reports" })).closest(
      "article",
    )!;
    const names = within(reports)
      .getAllByRole("row")
      .slice(1)
      .map((row) => within(row).getAllByRole("cell")[0].textContent);
    expect(names).toEqual(["Payroll Register"]);
  });

  it("downloads the payroll register of a paid run", async () => {
    serveReports();
    serveRuns();
    const asked: string[] = [];
    server.use(
      http.get(`${payroll}/runs/run_01/register`, ({ request }) => {
        asked.push(new URL(request.url).pathname);
        return new HttpResponse(register, { headers: { "Content-Type": "text/csv" } });
      }),
    );
    // jsdom has no object URLs or downloads: the file and the link are observed.
    const files: Blob[] = [];
    vi.stubGlobal("URL", Object.assign(URL, {
      createObjectURL: (file: Blob) => {
        files.push(file);
        return "blob:register";
      },
      revokeObjectURL: () => {},
    }));
    const clicked: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this);
    });
    const { user } = renderReports();

    await user.click(
      await screen.findByRole("button", { name: "Actions for Payroll Register" }),
    );
    await user.click(screen.getByRole("button", { name: "Download Report" }));

    const picker = within(
      (await screen.findByRole("heading", { name: "Payroll Register" })).closest("section")!,
    );
    const run = await picker.findByRole("button", { name: /Monthly payroll/ });
    expect(run).toHaveTextContent("01/01/27 - 31/01/27");
    // Only runs that paid someone have a register.
    expect(picker.getAllByRole("button", { name: /Monthly payroll/ })).toHaveLength(1);
    await user.click(run);

    await waitFor(() => expect(clicked).toHaveLength(1));
    expect(asked).toEqual(["/test-business/payroll/runs/run_01/register"]);
    expect(clicked[0]).toHaveAttribute("download", "payroll-register-monthly-payroll-2027-01-31.csv");
    expect(await files[0].text()).toBe(register);
  });

  it("shows a spinner on the run while its register downloads", async () => {
    serveReports();
    serveRuns();
    server.use(http.get(`${payroll}/runs/run_01/register`, () => delay("infinite")));
    const { user } = renderReports();

    await user.click(
      await screen.findByRole("button", { name: "Actions for Payroll Register" }),
    );
    await user.click(screen.getByRole("button", { name: "Download Report" }));
    const run = await screen.findByRole("button", { name: /Monthly payroll/ });
    await user.click(run);

    const downloading = await within(run).findByRole("status", {
      name: "Downloading register",
    });
    expect(downloading.querySelector(".rolla-loader")).not.toBeNull();
    expect(run).toBeDisabled();
  });

  it("keeps the picker open with the API's reason when the register is refused", async () => {
    serveReports();
    serveRuns();
    server.use(
      http.get(`${payroll}/runs/run_01/register`, () =>
        rejected(409, "The register is available once the run is processed."),
      ),
    );
    const { user } = renderReports();

    await user.click(
      await screen.findByRole("button", { name: "Actions for Payroll Register" }),
    );
    await user.click(screen.getByRole("button", { name: "Download Report" }));
    await user.click(await screen.findByRole("button", { name: /Monthly payroll/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The register is available once the run is processed.",
    );
  });

  it("says when no run has been paid yet", async () => {
    serveReports();
    serveRuns([upcomingRun]);
    const { user } = renderReports();

    await user.click(
      await screen.findByRole("button", { name: "Actions for Payroll Register" }),
    );
    await user.click(screen.getByRole("button", { name: "Download Report" }));

    expect(await screen.findByText("No pay run has been paid yet.")).toBeInTheDocument();
  });
});
