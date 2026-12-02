import { delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { format, parseISO } from "date-fns";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, recordTo, rejected, type Write } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import {
  makeFunding,
  makePayrollEmployee,
  makeQuote,
  makeRun,
  makeRunItem,
  makeSchedule,
  makeTotals,
} from "@/test/factories/payroll";
import type { PayrollProcessedRun } from "@/utils/lib/types/payroll.types";
import { payrollRoutes } from "../../../routes";
import { ProcessPayRun } from "./process-pay-run";

// Requests and responses follow Hiring_API.md: "Payroll" → Get a pay run,
// Review: quote the run, Process: start / resend the OTP / confirm with the
// code, Skip or include an employee, Add an adjustment, Send payslips.

const run = `${payroll}/runs/run_02`;
const processPath = "/payroll/pay-runs/sched_01/process";

// Ada is paid in the wallet currency (CAD), Grace in USD at a locked rate,
// and Alan is skipped on this run.
const ada = makeRunItem();
const grace = makeRunItem({
  item_id: "item_02",
  employee: makePayrollEmployee({ hire_id: "hire_04", full_name: "Grace Hopper", country: "US" }),
  currency: "USD",
  totals: makeTotals({
    gross: "6000.0000",
    benefits: "0.0000",
    tax: "900.0000",
    deductions: "100.0000",
    employer_contribution: "0.0000",
    net: "5000.0000",
    total_cost: "6000.0000",
  }),
  lines: [
    { kind: "earning", name: "Salary", amount: "6000.0000", source: "base" },
    { kind: "tax", name: "Federal income tax", amount: "900.0000", source: "adjustment", adjustment_id: "adj_09" },
    { kind: "deduction", name: "401(k)", amount: "100.0000", source: "hire_deduction" },
  ],
});
const alan = makeRunItem({
  item_id: "item_03",
  employee: makePayrollEmployee({ hire_id: "hire_05", full_name: "Alan Turing" }),
  status: "skipped",
});
const openRun = makeRun({
  items: [ada, grace, alan],
  employee_count: 2,
  totals: makeTotals({
    gross: "16200.0000",
    benefits: "80.0000",
    tax: "2100.0000",
    deductions: "150.0000",
    employer_contribution: "160.0000",
    net: "13870.0000",
    total_cost: "16360.0000",
  }),
});
const funding = makeFunding({
  groups: [
    makeFunding().groups[0],
    {
      currency: "USD",
      people: 1,
      local_net: "5000.0000",
      payout_fees: "1.5000",
      rate: "0.7300",
      funding_amount: "6885.0700",
      fx_fee: "34.2500",
      failure_reason: null,
    },
  ],
  items: [
    { item_id: "item_01", hire_id: "hire_03", currency: "CAD", net: "8870.0000", cost: "8870.0000" },
    { item_id: "item_02", hire_id: "hire_04", currency: "USD", net: "5000.0000", cost: "6849.3200" },
  ],
  payout_fees: "3.0000",
  fx_fees: "34.2500",
  total_debit: "15756.5700",
});
// The run's totals at the locked rates: Grace's USD pay costs more than at
// today's live rate, which `openRun.totals` uses.
const lockedTotals = makeTotals({
  gross: "16250.0000",
  benefits: "80.0000",
  tax: "2110.0000",
  deductions: "150.0000",
  employer_contribution: "160.0000",
  net: "13910.0000",
  total_cost: "16410.0000",
});
const quote = makeQuote({
  funding,
  locked_totals: lockedTotals,
  checks: [
    { key: "tax_details", label: "Payroll tax details are on file", passed: true, detail: null },
    {
      key: "pay_date_business_day",
      label: "Pay date is a business day in every country paid",
      passed: false,
      detail: "2027-02-28 falls on a weekend.",
    },
    {
      key: "wallet_balance",
      label: "Wallet covers the total of CAD 15756.5700",
      passed: true,
      detail: "Available CAD 50000.0000.",
    },
  ],
});
const queued = { status: "pending", failure_reason: null } as const;
const processedRun: PayrollProcessedRun = {
  ...openRun,
  status: "processed",
  funding,
  items: [{ ...ada, payment: queued }, { ...grace, payment: queued }, alan],
};
/** The USD conversion failed, so Grace was not paid; Ada was. */
const partlyPaidRun: PayrollProcessedRun = {
  ...processedRun,
  status: "partially_failed",
  items: [
    { ...ada, payment: queued },
    { ...grace, payment: { status: "failed", failure_reason: "The USD conversion failed." } },
    alan,
  ],
};
/** "Process: start" for `quote`, optionally priced differently. */
const processStart = (total = funding.total_debit, locked_totals = lockedTotals) => ({
  ...quote,
  locked_totals,
  total_debit: total,
  funding: { ...funding, total_debit: total },
  confirm_token: "CONFIRM_TOKEN",
  expires_at: "2027-02-20T12:24:23.353Z",
});

/** The schedule, its open run and the quote, counting run reads and quotes. */
function serveRun() {
  const calls = { run: 0, quote: 0 };
  server.use(
    http.get(`${payroll}/schedules/sched_01`, () => ok({ schedule: makeSchedule() })),
    http.get(run, () => {
      calls.run++;
      return ok({ run: openRun });
    }),
    http.post(`${run}/quote`, () => {
      calls.quote++;
      return ok(quote);
    }),
  );
  return calls;
}

function LocationProbe() {
  return <p data-testid="location">{useLocation().pathname}</p>;
}

const renderProcess = () =>
  renderWithProviders(
    <>
      <Routes>
        <Route path={payrollRoutes.home} element={<p>Pay Runs tab</p>} />
        <Route path={payrollRoutes.process} element={<ProcessPayRun />} />
      </Routes>
      <LocationProbe />
    </>,
    { preloadedState: { business: makeBusinessState() }, initialEntries: [processPath] },
  );

type User = ReturnType<typeof renderProcess>["user"];

const fxCard = () => screen.getByRole("heading", { name: "FX Rates" }).closest("article")!;
const employeeRow = (name: string) => screen.getByText(name).closest("tr")!;
const totalRow = (label: string) => within(fxCard()).getByText(label).parentElement!;

async function openReview(user: User) {
  await user.click(await screen.findByRole("button", { name: "Review and Submit" }));
  return screen.findByRole("heading", { name: "Checks" });
}

async function startProcessing(user: User) {
  await openReview(user);
  await user.click(screen.getByRole("checkbox", { name: /authorize this payrun/ }));
  await user.click(screen.getByRole("button", { name: "Submit Payrun" }));
  return screen.findByText("Transaction OTP");
}

const enterCode = (user: User, code: string) =>
  user.type(screen.getByLabelText("Digit 1 of 6"), code);

describe("Process Pay Run: loading", () => {
  it("shimmers the page in its own shape while the run loads", async () => {
    server.use(http.get(`${payroll}/schedules/sched_01`, () => delay("infinite")));
    const { container, user } = renderProcess();

    expect(await screen.findByRole("status", { name: "Loading pay run" })).toBeInTheDocument();
    expect(container.querySelector(".rolla-loader")).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Gross pay" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "FX Rates" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Review and Submit" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back to pay runs" }));
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/payroll$/);
  });

  it("keeps shimmering until the run is priced", async () => {
    serveRun();
    server.use(http.post(`${run}/quote`, () => delay("infinite")));
    renderProcess();

    expect(await screen.findByRole("status", { name: "Loading pay run" })).toBeInTheDocument();
    expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument();
  });
});

describe("Process Pay Run: details", () => {
  it("quotes the open run and shows its totals in the wallet currency at the locked rates", async () => {
    const calls = serveRun();
    renderProcess();

    expect(await screen.findByRole("heading", { name: "Monthly payroll" })).toBeInTheDocument();
    await waitFor(() => expect(calls.quote).toBeGreaterThanOrEqual(1));
    const totals = within(screen.getByRole("region", { name: "Pay run totals" }));
    await waitFor(() =>
      expect(totals.getByText("Total Employer Cost").parentElement).toHaveTextContent("$16,410.00"),
    );
    // Benefits, tax and deductions taken from employees' pay.
    expect(totals.getByText("Employee Deductions").parentElement).toHaveTextContent("$2,340.00");
    expect(totals.getByText("Net Pay").parentElement).toHaveTextContent("$13,910.00");
    expect(totals.getByText("FX Fees").parentElement).toHaveTextContent("$34.25");
  });

  it("lists who is paid, at what cost to the wallet, and greys out who is skipped", async () => {
    serveRun();
    renderProcess();

    expect(await screen.findByRole("columnheader", { name: "Cost (CAD)" })).toBeInTheDocument();
    expect(employeeRow("Ada Lovelace")).toHaveTextContent("Canada");
    expect(employeeRow("Grace Hopper")).toHaveTextContent("United States");
    expect(employeeRow("Grace Hopper")).toHaveTextContent("$6,849");
    const skipped = employeeRow("Alan Turing");
    expect(skipped).toHaveTextContent("Skipped");
    expect(skipped).toHaveClass("opacity-50");
  });

  it("shows one FX row per pay currency with the fees that make up the total", async () => {
    serveRun();
    renderProcess();

    await screen.findByRole("heading", { name: "FX Rates" });
    const card = within(fxCard());
    expect(card.getByRole("columnheader", { name: "Currency" })).toBeInTheDocument();
    expect(card.getByRole("columnheader", { name: "CAD" })).toBeInTheDocument();
    const usd = card.getByRole("cell", { name: "USD" }).closest("tr")!;
    expect(usd).toHaveTextContent("$5,000");
    expect(usd).toHaveTextContent("1 CAD = US$0.7300");
    expect(usd).toHaveTextContent("$6,849");
    expect(card.getByRole("cell", { name: "CAD" }).closest("tr")).toHaveTextContent("1 CAD = $1");

    expect(totalRow("Subtotal")).toHaveTextContent("$15,719.32");
    expect(totalRow("Payout fees")).toHaveTextContent("$3.00");
    expect(totalRow("FX fee")).toHaveTextContent("$34.25");
    expect(totalRow("Total")).toHaveTextContent("$15,756.57");
    expect(totalRow("CAD wallet")).toHaveTextContent("$50,000.00");
    expect(totalRow("CAD wallet")).toHaveTextContent("Sufficient Fund");
    const lockedAt = format(parseISO(funding.locked_at), "HH:mm");
    expect(card.getByText(`Rates locked at ${lockedAt}`)).toBeInTheDocument();
  });

  it("takes fresh rates when the business refreshes them", async () => {
    const calls = serveRun();
    const { user } = renderProcess();

    await screen.findByRole("heading", { name: "FX Rates" });
    const before = calls.quote;
    await user.click(screen.getByRole("button", { name: "Refresh rates" }));

    await waitFor(() => expect(calls.quote).toBe(before + 1));
  });

  it("breaks an employee's pay down into earnings, deductions and employer contributions", async () => {
    serveRun();
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Ada Lovelace" }));

    const breakdown = screen.getByText("Employee deductions").closest("div")!.parentElement!;
    expect(breakdown).toHaveTextContent("Commission");
    expect(breakdown).toHaveTextContent("Gross Pay");
    expect(breakdown).toHaveTextContent("Income tax withheld");
    expect(breakdown).toHaveTextContent("Employer contribution");
    // The wallet cost is net pay converted, not the employer's full cost.
    expect(screen.getByText(/Net pay in CAD/)).toBeInTheDocument();
    expect(screen.queryByText(/Employer cost/)).not.toBeInTheDocument();
  });

  it("skips an employee from the run and prices it again", async () => {
    const calls = serveRun();
    const writes: Write[] = [];
    server.use(http.post(`${run}/items/item_01/skip`, recordTo(writes, { run: openRun })));
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Ada Lovelace" }));
    await waitFor(() => expect(calls.quote).toBeGreaterThan(0));
    // Counted before the skip: the re-price may land before or after "Done".
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Skip from run" }));
    await user.click(screen.getByRole("button", { name: "Skip Employee" }));
    expect(await screen.findByText("Employee Skipped")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));

    expect(writes).toEqual([{ method: "POST", path: "runs/run_02/items/item_01/skip", body: {} }]);
    await waitFor(() => expect(calls.quote).toBeGreaterThan(quotes));
  });

  it("keeps the employees on screen when the run cannot be priced, so the one at fault can be skipped", async () => {
    const calls = serveRun();
    server.use(
      http.post(`${run}/quote`, () => {
        calls.quote++;
        return calls.quote === 1
          ? rejected(422, "Grace Hopper's net pay must be greater than zero.")
          : ok(quote);
      }),
      http.post(`${run}/items/item_02/skip`, () => ok({ run: openRun })),
    );
    const { user } = renderProcess();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Grace Hopper's net pay must be greater than zero.",
    );
    expect(screen.getByRole("button", { name: "Review and Submit" })).toBeDisabled();
    expect(screen.queryByRole("heading", { name: "FX Rates" })).not.toBeInTheDocument();
    // Without a quote there are no locked totals to show.
    const totals = within(screen.getByRole("region", { name: "Pay run totals" }));
    for (const label of ["Total Employer Cost", "Employee Deductions", "Net Pay", "FX Fees"])
      expect(totals.getByText(label).parentElement).toHaveTextContent("—");

    await user.click(screen.getByRole("button", { name: "Pay breakdown for Grace Hopper" }));
    await user.click(screen.getByRole("button", { name: "Skip from run" }));
    await user.click(screen.getByRole("button", { name: "Skip Employee" }));
    await user.click(await screen.findByRole("button", { name: "Done" }));

    // Priced again without her: the FX rates are back and the run can be reviewed.
    expect(await screen.findByRole("heading", { name: "FX Rates" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review and Submit" })).toBeEnabled();
  });

  it("prices the run again even when the skip confirmation is closed without Done", async () => {
    const calls = serveRun();
    server.use(http.post(`${run}/items/item_01/skip`, () => ok({ run: openRun })));
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Skip from run" }));
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Skip Employee" }));
    expect(await screen.findByText("Employee Skipped")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("prices the run again even when the adjustment confirmation is closed without Done", async () => {
    const calls = serveRun();
    server.use(http.post(`${payroll}/adjustments`, () => ok({ adjustment: {}, run: {} })));
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Grace Hopper" }));
    await user.click(screen.getByRole("button", { name: "Add adjustment" }));
    await user.type(screen.getByLabelText(/^Name/), "Parking");
    await user.type(screen.getByLabelText(/^Amount/), "25");
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Add Adjustment" }));
    expect(await screen.findByText("Adjustment Added")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("includes a skipped employee again", async () => {
    const calls = serveRun();
    const writes: Write[] = [];
    server.use(http.post(`${run}/items/item_03/unskip`, recordTo(writes, { run: openRun })));
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Alan Turing" }));
    expect(screen.queryByRole("button", { name: "Skip from run" })).not.toBeInTheDocument();
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Include" }));

    await waitFor(() =>
      expect(writes).toEqual([{ method: "POST", path: "runs/run_02/items/item_03/unskip", body: {} }]),
    );
    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("adds an adjustment to the employee whose pay is open, then prices the run again", async () => {
    const calls = serveRun();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/adjustments`, recordTo(writes, { adjustment: {}, run: {} })));
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Pay breakdown for Grace Hopper" }));
    await waitFor(() => expect(calls.quote).toBeGreaterThan(0));
    // Counted before the write: the re-price may land before or after "Done".
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Add adjustment" }));
    // The employee is already chosen.
    expect(screen.queryByLabelText(/^Employee/)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/^Adjustment Type/), "Deductions");
    await user.type(screen.getByLabelText(/^Name/), "Parking");
    await user.type(screen.getByLabelText(/^Amount/), "25");
    await user.click(screen.getByRole("button", { name: "Add Adjustment" }));
    expect(await screen.findByText("Adjustment Added")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));

    expect(writes).toEqual([
      {
        method: "POST",
        path: "adjustments",
        body: {
          schedule_id: "sched_01",
          hire_id: "hire_04",
          kind: "deduction",
          name: "Parking",
          amount: "25",
          one_time: true,
        },
      },
    ]);
    await waitFor(() => expect(calls.quote).toBeGreaterThan(quotes));
  });

  it("goes back to the Pay Runs tab", async () => {
    serveRun();
    const { user } = renderProcess();

    await user.click(await screen.findByRole("button", { name: "Back to pay runs" }));

    expect(screen.getByTestId("location")).toHaveTextContent(/^\/payroll$/);
  });
});

describe("Process Pay Run: when it cannot be processed", () => {
  it("explains why and offers to fix it in Edit Pay Run, without a retry", async () => {
    serveRun();
    server.use(
      http.post(`${run}/quote`, () =>
        rejected(422, "Sophia Anderson: net pay must be greater than zero."),
      ),
    );
    const { user } = renderProcess();

    expect(
      await screen.findByRole("heading", { name: "This pay run can't be processed yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sophia Anderson: net pay must be greater than zero."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back to Pay Runs" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit Pay Run" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/payroll/pay-runs/sched_01/edit");
  });

  it("sends back to Pay Runs, not to Edit Pay Run, when the schedule cannot be found", async () => {
    server.use(
      http.get(`${payroll}/schedules/sched_01`, () => rejected(404, "Schedule not found.")),
    );
    const { user } = renderProcess();

    expect(
      await screen.findByRole("heading", { name: "We couldn't load this pay run" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Schedule not found.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Pay Run" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Fix it in Edit Pay Run/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to Pay Runs" }));
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/payroll$/);
  });

  it("does not send to Edit Pay Run when the open run cannot be read", async () => {
    serveRun();
    server.use(http.get(run, () => rejected(403, "You do not have access to this pay run.")));
    renderProcess();

    expect(
      await screen.findByRole("heading", { name: "We couldn't load this pay run" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Pay Run" })).not.toBeInTheDocument();
  });

  it("offers to try again when the API could not answer", async () => {
    const calls = serveRun();
    server.use(
      http.post(`${run}/quote`, () => {
        calls.quote++;
        return rejected(503, "Service unavailable.");
      }),
    );
    const { user } = renderProcess();

    expect(
      await screen.findByRole("heading", { name: "We couldn't load this pay run" }),
    ).toBeInTheDocument();
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("offers to try again, not Edit Pay Run, when quoting was rate limited", async () => {
    const calls = serveRun();
    server.use(
      http.post(`${run}/quote`, () => {
        calls.quote++;
        return rejected(429, "Too many requests. Try again in a minute.");
      }),
    );
    const { user } = renderProcess();

    expect(
      await screen.findByText("Too many requests. Try again in a minute."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Pay Run" })).not.toBeInTheDocument();
    const quotes = calls.quote;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("says a schedule without a run has nothing to process yet", async () => {
    server.use(
      http.get(`${payroll}/schedules/sched_01`, () =>
        ok({ schedule: makeSchedule({ next_run: null }) }),
      ),
    );
    renderProcess();

    expect(
      await screen.findByRole("heading", { name: "This pay run can't be processed yet" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/no pay run to process yet/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Pay Run" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again/i })).not.toBeInTheDocument();
  });
});

describe("Process Pay Run: review and submit", () => {
  it("shows the API's checks, warning on the ones that did not pass", async () => {
    serveRun();
    const { user } = renderProcess();

    await openReview(user);

    const passed = screen.getByText("Payroll tax details are on file").closest("li")!;
    expect(within(passed).getByRole("img", { name: "Passed" })).toBeInTheDocument();
    const warning = screen.getByText("Pay date is a business day in every country paid").closest("li")!;
    expect(within(warning).getByRole("img", { name: "Warning" })).toBeInTheDocument();
    expect(warning).toHaveTextContent("2027-02-28 falls on a weekend.");
  });

  it("says what submitting does, as the API does it", async () => {
    serveRun();
    const { user } = renderProcess();

    await openReview(user);

    const steps = screen.getByText("What happens when you submit").parentElement!;
    expect(steps).toHaveTextContent("$15,756.57 is taken from your CAD wallet");
    expect(steps).toHaveTextContent("converted to USD at the locked rates");
    expect(steps).toHaveTextContent("paid as soon as you confirm the code we email you");
    expect(steps).toHaveTextContent("send payslips");
    expect(steps).not.toHaveTextContent("statutory remittances");
  });

  it("submits only once the business authorizes the total", async () => {
    serveRun();
    const writes: Write[] = [];
    server.use(
      http.post(`${run}/process`, recordTo(writes, { ...quote, confirm_token: "CONFIRM_TOKEN", expires_at: "2027-02-20T12:24:23.353Z" })),
    );
    const { user } = renderProcess();

    await openReview(user);
    expect(screen.getByRole("button", { name: "Submit Payrun" })).toBeDisabled();
    // The business authorizes the wallet debit, not the employer cost.
    await user.click(screen.getByRole("checkbox", { name: /authorize this payrun for \$15,756\.57/ }));
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));

    expect(await screen.findByText("Transaction OTP")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_02/process" }]);
    // The code confirms what processing priced, so that is what the dialog names.
    expect(screen.getByText(/You are authorizing \$15,756\.57 from your CAD wallet/)).toBeInTheDocument();
  });

  it("sends the business back to authorize again when processing priced a different total", async () => {
    serveRun();
    let attempts = 0;
    server.use(
      http.post(`${run}/process`, () => {
        attempts++;
        // Rates moved, or another admin added a bonus, since the page was quoted.
        return ok(processStart("16000.0000", { ...lockedTotals, total_cost: "16650.0000" }));
      }),
    );
    const { user } = renderProcess();

    await openReview(user);
    await user.click(screen.getByRole("checkbox", { name: /authorize this payrun for \$15,756\.57/ }));
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The total changed from $15,756.57 to $16,000.00 since you reviewed it. Check the figures and authorize the new total.",
    );
    expect(screen.queryByText("Transaction OTP")).not.toBeInTheDocument();
    // The cards show the totals processing locked.
    const totals = within(screen.getByRole("region", { name: "Pay run totals" }));
    expect(totals.getByText("Total Employer Cost").parentElement).toHaveTextContent("$16,650.00");
    const authorize = screen.getByRole("checkbox", { name: /authorize this payrun for \$16,000\.00/ });
    expect(authorize).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Submit Payrun" })).toBeDisabled();

    // Authorizing the new debit goes on to the code.
    await user.click(authorize);
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));
    expect(await screen.findByText(/You are authorizing \$16,000\.00/)).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it("lets the business submit again after refreshing an unconfirmed result", async () => {
    const calls = serveRun();
    let attempts = 0;
    server.use(
      http.post(`${run}/process`, () =>
        ++attempts === 1
          ? rejected(502, "Bad gateway")
          : ok({ ...quote, confirm_token: "CONFIRM_TOKEN", expires_at: "2027-02-20T12:24:23.353Z" }),
      ),
    );
    const { user } = renderProcess();

    await openReview(user);
    await user.click(screen.getByRole("checkbox", { name: /authorize this payrun/ }));
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/We could not confirm the result/);

    // Refreshing re-reads the run and its price, so submitting is possible again.
    const reads = calls.run;
    await user.click(screen.getByRole("button", { name: "Refresh status" }));
    await waitFor(() => expect(calls.run).toBe(reads + 1));
    await waitFor(() => expect(screen.getByRole("button", { name: "Submit Payrun" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));

    expect(await screen.findByText("Transaction OTP")).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it("stays on the review with the API's reason when processing is refused", async () => {
    serveRun();
    server.use(
      http.post(`${run}/process`, () =>
        rejected(422, "Add a USD wallet to pay Grace Hopper."),
      ),
    );
    const { user } = renderProcess();

    await openReview(user);
    await user.click(screen.getByRole("checkbox", { name: /authorize this payrun/ }));
    await user.click(screen.getByRole("button", { name: "Submit Payrun" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Add a USD wallet to pay Grace Hopper.");
    expect(screen.queryByText("Transaction OTP")).not.toBeInTheDocument();
  });
});

describe("Process Pay Run: the emailed code", () => {
  const serveProcess = (writes: Write[]) =>
    server.use(
      http.post(
        `${run}/process`,
        recordTo(writes, { ...quote, confirm_token: "CONFIRM_TOKEN", expires_at: "2027-02-20T12:24:23.353Z" }),
      ),
    );

  it("keeps the code dialog open when the code is wrong, and resends it", async () => {
    serveRun();
    const writes: Write[] = [];
    serveProcess(writes);
    server.use(
      http.post(`${run}/process/confirm`, () => rejected(422, "The code you entered is incorrect.")),
      http.post(
        `${run}/process/resend-otp`,
        recordTo(writes, null, "We've sent a new code to your email."),
      ),
    );
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "000000");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The code you entered is incorrect.");

    await user.click(screen.getByRole("button", { name: "Resend code" }));
    expect(await screen.findByText("We've sent a new code to your email.")).toBeInTheDocument();
    expect(writes.at(-1)).toEqual({
      method: "POST",
      path: "runs/run_02/process/resend-otp",
      body: { confirm_token: "CONFIRM_TOKEN" },
    });
    expect(screen.getByText("Transaction OTP")).toBeInTheDocument();
  });

  it("asks for a fresh review when the locked rates expired", async () => {
    const calls = serveRun();
    serveProcess([]);
    server.use(
      http.post(`${run}/process/confirm`, () =>
        rejected(410, "The exchange rates expired. Review the pay run again."),
      ),
    );
    const { user } = renderProcess();

    await startProcessing(user);
    const quotes = calls.quote;
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The exchange rates expired. Review the pay run again.",
    );
    expect(screen.queryByText("Transaction OTP")).not.toBeInTheDocument();
    await waitFor(() => expect(calls.quote).toBe(quotes + 1));
  });

  it("processes the run, sends the payslips and returns to Pay Runs", async () => {
    serveRun();
    const writes: Write[] = [];
    serveProcess(writes);
    server.use(
      http.post(`${run}/process/confirm`, recordTo(writes, { run: processedRun })),
      http.post(`${run}/payslips/send`, recordTo(writes, { sent: 2, run: processedRun })),
    );
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));

    expect(
      await screen.findByText("Your pay run has been successfully processed"),
    ).toBeInTheDocument();
    expect(writes).toContainEqual({
      method: "POST",
      path: "runs/run_02/process/confirm",
      body: { confirm_token: "CONFIRM_TOKEN", code: "937834" },
    });
    expect(screen.getByText("2 Employees")).toBeInTheDocument();
    expect(screen.getByText("CA$15,756.57")).toBeInTheDocument();
    expect(
      screen.getByText("You have successfully completed your Monthly payroll pay run."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send Payslip" }));
    expect(await screen.findByText("Payslip Sent")).toBeInTheDocument();
    expect(writes.at(-1)).toEqual({ method: "POST", path: "runs/run_02/payslips/send" });
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText("Sent")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send Payslip" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/payroll$/);
  });

  it("says who was not paid when some payouts failed", async () => {
    serveRun();
    serveProcess([]);
    server.use(http.post(`${run}/process/confirm`, () => ok({ run: partlyPaidRun })));
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));

    expect(
      await screen.findByText("Your pay run was processed, but some payments failed"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/successfully/)).not.toBeInTheDocument();
    const failed = screen.getByRole("list", { name: "Payments that failed" });
    expect(within(failed).getAllByRole("listitem")).toHaveLength(1);
    expect(failed).toHaveTextContent("Grace Hopper");
    expect(failed).toHaveTextContent("The USD conversion failed.");
    expect(screen.getByText(/Retry them from the Payments tab/)).toBeInTheDocument();
  });

  it("shows the result when an unconfirmed code turns out to have processed the run", async () => {
    serveRun();
    serveProcess([]);
    server.use(http.post(`${run}/process/confirm`, () => rejected(504, "Gateway timeout")));
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/We could not confirm the result/);

    // Still sending the payouts: no result yet, so the dialog stays open.
    server.use(http.get(run, () => ok({ run: { ...processedRun, status: "processing" } })));
    await user.click(screen.getByRole("button", { name: "Refresh status" }));
    expect(await screen.findByText(/still sending payouts/)).toBeInTheDocument();
    expect(screen.getByText("Transaction OTP")).toBeInTheDocument();

    // The payouts went out after all.
    server.use(http.get(run, () => ok({ run: processedRun })));
    await user.click(screen.getByRole("button", { name: "Refresh status" }));

    expect(
      await screen.findByText("Your pay run has been successfully processed"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Transaction OTP")).not.toBeInTheDocument();
  });

  it("lets the code be entered again when an unconfirmed run is still waiting", async () => {
    const calls = serveRun();
    serveProcess([]);
    let confirms = 0;
    server.use(
      http.post(`${run}/process/confirm`, () =>
        ++confirms === 1 ? rejected(504, "Gateway timeout") : ok({ run: processedRun }),
      ),
    );
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));
    await screen.findByRole("alert");

    const reads = calls.run;
    await user.click(screen.getByRole("button", { name: "Refresh status" }));
    await waitFor(() => expect(calls.run).toBe(reads + 1));
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(screen.getByText("Transaction OTP")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));
    expect(
      await screen.findByText("Your pay run has been successfully processed"),
    ).toBeInTheDocument();
  });

  it("keeps the payslips unsent with the API's reason when sending fails", async () => {
    serveRun();
    serveProcess([]);
    server.use(
      http.post(`${run}/process/confirm`, () => ok({ run: processedRun })),
      http.post(`${run}/payslips/send`, () => rejected(409, "Payslips were already sent.")),
    );
    const { user } = renderProcess();

    await startProcessing(user);
    await enterCode(user, "937834");
    await user.click(screen.getByRole("button", { name: "Process Pay Run" }));
    await user.click(await screen.findByRole("button", { name: "Send Payslip" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Payslips were already sent.");
    expect(screen.getByText("Not sent yet")).toBeInTheDocument();
  });
});
