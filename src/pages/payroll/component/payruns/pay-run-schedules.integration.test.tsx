import { delay, http } from "msw";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, recordTo, rejected, type Write } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import {
  WALLET_ID,
  makePayrollEmployee,
  makePayrollMetadata,
  makeRun,
  makeRunItem,
  makeSchedule,
} from "@/test/factories/payroll";
import type { PayrollRun, PayrollScheduleDetail } from "@/utils/lib/types/payroll.types";
import { payrollRoutes } from "../../routes";
import { PayRunCalendar } from "./calendar/pay-run-calendar";
import { EditPayRun } from "./edit/edit-pay-run";
import PayRuns from "./payruns";

// Requests and responses follow Hiring_API.md: "Payroll" (schedules, the
// schedule's employees, pay run, skipping an employee, adjustments, calendar)
// and the wallets list.
const api = "https://api.rolla.test/test-business";
const schedulePath = `${payroll}/schedules/sched_01`;

/** The schedule and its open run, counting how often the schedule is read. */
function serveSchedule(schedule: PayrollScheduleDetail = makeSchedule()) {
  const reads = { schedule: 0 };
  server.use(
    http.get(schedulePath, () => {
      reads.schedule++;
      return ok({ schedule });
    }),
    http.get(`${payroll}/runs/run_02`, () => ok({ run: makeRun() })),
  );
  return reads;
}

/** Replaces the open run, counting how often it is read. */
function serveRun(run: PayrollRun = makeRun()) {
  const reads = { run: 0 };
  server.use(
    http.get(`${payroll}/runs/run_02`, () => {
      reads.run++;
      return ok({ run });
    }),
  );
  return reads;
}

// The schedule forms list the frequencies the API offers.
beforeEach(() => {
  server.use(http.get(`${payroll}/metadata`, () => ok(makePayrollMetadata())));
});

function LocationProbe() {
  return <p data-testid="location">{useLocation().pathname}</p>;
}

const renderPayRuns = (path: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path={payrollRoutes.home} element={<PayRuns />} />
        <Route path={payrollRoutes.editSchedule} element={<EditPayRun />} />
        <Route path={payrollRoutes.calendar} element={<PayRunCalendar />} />
        <Route path={payrollRoutes.process} element={<p>Process page</p>} />
      </Routes>
      <LocationProbe />
    </>,
    { preloadedState: { business: makeBusinessState() }, initialEntries: [path] },
  );

const editPath = "/payroll/pay-runs/sched_01/edit";
const location = () => screen.getByTestId("location");

/** The tab's pay run history, empty: these tests are about the schedule cards. */
const serveNoHistory = () =>
  server.use(
    http.get(`${payroll}/runs`, () =>
      ok({ runs: [], pagination: { page: 1, limit: 10, total: 0, total_pages: 0 } }),
    ),
  );

describe("Pay Runs tab", () => {
  beforeEach(serveNoHistory);
  it("shimmers the schedule cards until the schedules arrive", async () => {
    server.use(http.get(`${payroll}/schedules`, () => delay("infinite")));
    renderPayRuns("/payroll");

    expect(
      await screen.findByRole("status", { name: "Loading pay run schedules" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Active Pay Runs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Pay Run" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pay Runs" })).toBeInTheDocument();
    // The card is shimmer from edge to edge.
    for (const text of ["Next Pay run", "Frequency", "Gross Earnings", "Total Cost"])
      expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it("shows one card per schedule with its next run", async () => {
    server.use(
      http.get(`${payroll}/schedules`, () =>
        ok({
          schedules: [
            makeSchedule(),
            makeSchedule({
              schedule_id: "sched_02",
              name: "Weekly contractors",
              status: "incomplete",
              employee_count: 0,
              next_run: null,
            }),
          ],
        }),
      ),
    );
    const { user } = renderPayRuns("/payroll");

    expect(await screen.findByRole("heading", { name: "Monthly payroll" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Weekly contractors" })).toBeInTheDocument();
    expect(screen.getByText("01/02/2027 - 28/02/2027")).toBeInTheDocument();
    expect(screen.getByText("CA$10,200.00")).toBeInTheDocument();
    expect(screen.getByText("CA$10,360.00")).toBeInTheDocument();

    // The incomplete schedule has no run to show or process yet.
    await user.click(screen.getByRole("button", { name: "Expand schedule" }));
    expect(screen.getByText(/Add employees and a wallet in Edit pay run/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Process Pay Run" })).toHaveLength(1);

    await user.click(screen.getAllByRole("button", { name: "Edit pay run" })[1]);
    expect(location()).toHaveTextContent("/payroll/pay-runs/sched_02/edit");
  });

  it("breaks the next run's cost into the six figures the design shows", async () => {
    server.use(http.get(`${payroll}/schedules`, () => ok({ schedules: [makeSchedule()] })));
    renderPayRuns("/payroll");

    const card = (await screen.findByRole("heading", { name: "Monthly payroll" })).closest("article")!;
    const stat = (label: string) => within(card).getByText(label).parentElement!;
    expect(stat("Gross Earnings")).toHaveTextContent("CA$10,200.00");
    expect(stat("Benefits")).toHaveTextContent("CA$80.00");
    expect(stat("Tax")).toHaveTextContent("CA$1,200.00");
    expect(stat("Deductions")).toHaveTextContent("CA$50.00");
    expect(stat("Company Contribution")).toHaveTextContent("CA$160.00");
    expect(stat("Total Cost")).toHaveTextContent("CA$10,360.00");
  });

  it("asks only for the start date, which sets the period's start day", async () => {
    server.use(http.get(`${payroll}/schedules`, () => ok({ schedules: [] })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Create Pay run Schedule" }));
    // The API takes the start day from the date, so there is no separate day picker.
    expect(screen.queryByRole("combobox", { name: /period starts|Pay Period Start/ })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Payrun Frequency/), "Biweekly");
    expect(screen.queryByRole("combobox", { name: /Pay Period Start/ })).not.toBeInTheDocument();
  });

  it("creates a schedule from the empty state and opens it to add employees", async () => {
    const writes: Write[] = [];
    server.use(
      http.get(`${payroll}/schedules`, () => ok({ schedules: [] })),
      http.post(`${payroll}/schedules`, recordTo(writes, { schedule: { schedule_id: "sched_09" } })),
    );
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Create Pay run Schedule" }));
    fireEvent.change(screen.getByLabelText(/Pay Period Start/, { selector: "input" }), {
      target: { value: "2027-01-01" },
    });
    await user.click(screen.getByRole("button", { name: "Create Schedule" }));

    expect(await screen.findByText(/Add the employees you want to pay/)).toBeInTheDocument();
    expect(writes).toEqual([
      {
        method: "POST",
        path: "schedules",
        body: {
          name: "Monthly Schedule",
          frequency: "monthly",
          first_period_start: "2027-01-01",
          // The first weekday after the period ends on Sun Jan 31.
          first_pay_date: "2027-02-01",
        },
      },
    ]);
    await user.click(screen.getByRole("button", { name: "View Payrun" }));
    expect(location()).toHaveTextContent("/payroll/pay-runs/sched_09/edit");
  });

  it("offers every frequency the API lists, and starts semimonthly periods on the 1st or 16th", async () => {
    const writes: Write[] = [];
    server.use(
      http.get(`${payroll}/schedules`, () => ok({ schedules: [] })),
      http.post(`${payroll}/schedules`, recordTo(writes, { schedule: { schedule_id: "sched_09" } })),
    );
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Create Pay run Schedule" }));
    await user.selectOptions(await screen.findByLabelText(/Payrun Frequency/), "Semimonthly");
    const periodStart = screen.getByLabelText(/Pay Period Start/, { selector: "input" });
    fireEvent.change(periodStart, { target: { value: "2027-01-10" } });

    expect(screen.getByText(/start on the 1st or the 16th/)).toBeInTheDocument();
    const create = screen.getByRole("button", { name: "Create Schedule" });
    expect(create).toBeDisabled();

    fireEvent.change(periodStart, { target: { value: "2027-01-16" } });
    await user.click(create);

    await screen.findByText(/Add the employees you want to pay/);
    expect(writes).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({
          frequency: "semimonthly",
          first_period_start: "2027-01-16",
          first_pay_date: "2027-02-01",
        }),
      }),
    ]);
  });

  it("refuses a pay date on a weekend", async () => {
    server.use(http.get(`${payroll}/schedules`, () => ok({ schedules: [] })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Create Pay run Schedule" }));
    fireEvent.change(screen.getByLabelText(/Pay Period Start/, { selector: "input" }), {
      target: { value: "2027-01-01" },
    });
    fireEvent.change(screen.getByLabelText(/Payment Date/, { selector: "input" }), {
      target: { value: "2027-02-06" },
    });

    expect(screen.getByText("Pick a pay date on a weekday.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Schedule" })).toBeDisabled();
  });

  it("opens the schedule's run on its own process page", async () => {
    server.use(http.get(`${payroll}/schedules`, () => ok({ schedules: [makeSchedule()] })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Process Pay Run" }));

    expect(location()).toHaveTextContent("/payroll/pay-runs/sched_01/process");
  });

  it("adds an adjustment from the card for the employee the business picks", async () => {
    serveSchedule(
      makeSchedule({
        employees: [
          makePayrollEmployee(),
          makePayrollEmployee({ hire_id: "hire_04", full_name: "Grace Hopper" }),
        ],
      }),
    );
    const writes: Write[] = [];
    const reads = { schedules: 0 };
    server.use(
      http.get(`${payroll}/schedules`, () => {
        reads.schedules++;
        return ok({ schedules: [makeSchedule()] });
      }),
      http.post(`${payroll}/adjustments`, recordTo(writes, { adjustment: {}, run: {} })),
    );
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Add Adjustment" }));
    await user.selectOptions(await screen.findByLabelText(/^Employee/), "Grace Hopper");
    await user.selectOptions(screen.getByLabelText(/^Adjustment Type/), "Tax");
    await user.type(screen.getByLabelText(/^Name/), "Provincial tax");
    await user.type(screen.getByLabelText(/^Amount/), "300");
    // The card's link has the same name as the form's submit button.
    await user.click(screen.getAllByRole("button", { name: "Add Adjustment" }).at(-1)!);

    expect(await screen.findByText("Adjustment Added")).toBeInTheDocument();
    expect(writes).toEqual([
      {
        method: "POST",
        path: "adjustments",
        body: {
          schedule_id: "sched_01",
          hire_id: "hire_04",
          kind: "tax",
          name: "Provincial tax",
          amount: "300",
          // A one-off unless the business makes it recurring.
          one_time: true,
        },
      },
    ]);
    // The card reads its schedule again, so its totals include the adjustment.
    await waitFor(() => expect(reads.schedules).toBe(2));
  });

  it("sends a recurring adjustment only when the business turns recurring on", async () => {
    serveSchedule(makeSchedule());
    const writes: Write[] = [];
    let listReads = 0;
    server.use(
      http.get(`${payroll}/schedules`, () => {
        listReads++;
        return ok({ schedules: [makeSchedule()] });
      }),
      http.post(`${payroll}/adjustments`, recordTo(writes, { adjustment: {}, run: {} })),
    );
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Add Adjustment" }));
    await user.selectOptions(await screen.findByLabelText(/^Employee/), "Ada Lovelace");
    await user.type(screen.getByLabelText(/^Name/), "Car allowance");
    await user.type(screen.getByLabelText(/^Amount/), "150");
    const recurring = screen.getByRole("switch", { name: "Make this a recurring adjustment" });
    expect(recurring).not.toBeChecked();
    await user.click(recurring);
    await user.click(screen.getAllByRole("button", { name: "Add Adjustment" }).at(-1)!);

    expect(await screen.findByText("Adjustment Added")).toBeInTheDocument();
    expect(writes).toEqual([
      expect.objectContaining({ body: expect.objectContaining({ one_time: false }) }),
    ]);
    // The tab reads the schedules again; wait so that read ends with this test.
    await waitFor(() => expect(listReads).toBe(2));
  });
});

describe("Pay run actions", () => {
  beforeEach(serveNoHistory);
  /** The schedules list, counting reads: the card moves on to the next run after an action. */
  function serveSchedules() {
    const reads = { schedules: 0 };
    server.use(
      http.get(`${payroll}/schedules`, () => {
        reads.schedules++;
        return ok({ schedules: [makeSchedule()] });
      }),
    );
    return reads;
  }

  it("skips the upcoming run and shows the schedule's next one", async () => {
    const reads = serveSchedules();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/runs/run_02/skip`, recordTo(writes, { run: {} })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));

    expect(await screen.findByText("Pay Run Skipped")).toBeInTheDocument();
    expect(screen.getByText(/01\/02\/2027 - 28\/02\/2027 pay cycle/)).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_02/skip" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.schedules).toBe(2));
    // The card shows the schedule's next run, not a badge for the skipped one.
    const card = screen.getByRole("heading", { name: "Monthly payroll" }).closest("article")!;
    expect(within(card).queryByText("Skipped")).not.toBeInTheDocument();
  });

  it("cancels the upcoming run, saying it can be reopened until the cut-off", async () => {
    const reads = serveSchedules();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/runs/run_02/cancel`, recordTo(writes, { run: {} })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Cancel pay run" }));
    expect(screen.getByText(/reopen it from Pay Run history until 24\/02\/2027/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel Pay Run" }));

    expect(await screen.findByText("Pay Run Cancelled")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_02/cancel" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.schedules).toBe(2));
  });

  it("shows the next run even when the skip confirmation is closed without Done", async () => {
    const reads = serveSchedules();
    server.use(http.post(`${payroll}/runs/run_02/skip`, () => ok({ run: {} })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));
    expect(await screen.findByText("Pay Run Skipped")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(reads.schedules).toBe(2));
  });

  it("refreshes the card's totals after an adjustment is added from it", async () => {
    const reads = serveSchedules();
    serveSchedule();
    server.use(http.post(`${payroll}/adjustments`, () => ok({ adjustment: {}, run: {} })));
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Add Adjustment" }));
    await user.selectOptions(await screen.findByLabelText(/^Employee/), "Ada Lovelace");
    await user.type(screen.getByLabelText(/^Name/), "Bonus");
    await user.type(screen.getByLabelText(/^Amount/), "500");
    await user.click(screen.getAllByRole("button", { name: "Add Adjustment" }).at(-1)!);
    expect(await screen.findByText("Adjustment Added")).toBeInTheDocument();

    await waitFor(() => expect(reads.schedules).toBe(2));
  });

  it("keeps the run with the API's reason when skipping is refused", async () => {
    serveSchedules();
    server.use(
      http.post(`${payroll}/runs/run_02/skip`, () =>
        rejected(409, "Only the upcoming pay run can be skipped."),
      ),
    );
    const { user } = renderPayRuns("/payroll");

    await user.click(await screen.findByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only the upcoming pay run can be skipped.",
    );
    expect(screen.queryByText("Pay Run Skipped")).not.toBeInTheDocument();
  });

  it("offers no run actions while the schedule has no run", async () => {
    server.use(
      http.get(`${payroll}/schedules`, () =>
        ok({ schedules: [makeSchedule({ status: "incomplete", next_run: null })] }),
      ),
    );
    renderPayRuns("/payroll");

    expect(await screen.findByRole("button", { name: "Edit pay run" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip pay run" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel pay run" })).not.toBeInTheDocument();
  });
});

describe("Edit Pay Run", () => {
  it("shows the schedule, its wallet and each employee's pay on the open run", async () => {
    serveSchedule();
    renderPayRuns(editPath);

    expect(await screen.findByText("Monthly payroll")).toBeInTheDocument();
    expect(screen.getByText("Canadian Dollar (CAD)")).toBeInTheDocument();
    const row = screen.getByText("Ada Lovelace").closest("tr")!;
    expect(row).toHaveTextContent("CA$10,200.00");
    expect(row).toHaveTextContent("CA$8,870.00");
  });

  it("lists the team without pay while the schedule has no run yet", async () => {
    // No run handler: reading a run here would fail the test.
    server.use(
      http.get(schedulePath, () =>
        ok({ schedule: makeSchedule({ status: "incomplete", wallet: null, next_run: null }) }),
      ),
    );
    renderPayRuns(editPath);

    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose Wallet" })).toBeInTheDocument();
  });

  it("offers only removal for an employee the schedule has no run to price yet", async () => {
    server.use(
      http.get(schedulePath, () =>
        ok({ schedule: makeSchedule({ status: "incomplete", wallet: null, next_run: null }) }),
      ),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    expect(screen.getByRole("button", { name: "Remove Employee" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Adjustments" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip Employee" })).not.toBeInTheDocument();
  });

  it("offers only skipping for a run item whose employee the API no longer returns", async () => {
    serveSchedule();
    serveRun(makeRun({ items: [makeRunItem({ employee: null })] }));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Removed employee" }));
    expect(screen.getByRole("button", { name: "Skip Employee" })).toBeInTheDocument();
    // Both need the hire, which the item no longer names.
    expect(screen.queryByRole("button", { name: "Add Adjustments" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Employee" })).not.toBeInTheDocument();
  });

  it("skips an employee for this pay run", async () => {
    serveSchedule();
    const reads = serveRun();
    const writes: Write[] = [];
    server.use(
      http.post(`${payroll}/runs/run_02/items/item_01/skip`, recordTo(writes, { run: makeRun() })),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Skip Employee" }));
    await user.click(screen.getAllByRole("button", { name: "Skip Employee" }).at(-1)!);

    expect(await screen.findByText("Employee Skipped")).toBeInTheDocument();
    expect(writes).toEqual([
      { method: "POST", path: "runs/run_02/items/item_01/skip", body: {} },
    ]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.run).toBe(2));
  });

  it("re-reads the run even when the skip confirmation is closed without Done", async () => {
    serveSchedule();
    const reads = serveRun();
    server.use(http.post(`${payroll}/runs/run_02/items/item_01/skip`, () => ok({ run: makeRun() })));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Skip Employee" }));
    await user.click(screen.getAllByRole("button", { name: "Skip Employee" }).at(-1)!);
    expect(await screen.findByText("Employee Skipped")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(reads.run).toBe(2));
  });

  it("includes an employee again after refreshing an unconfirmed include", async () => {
    serveSchedule();
    const reads = serveRun(makeRun({ items: [makeRunItem({ status: "skipped" })] }));
    let attempts = 0;
    server.use(
      http.post(`${payroll}/runs/run_02/items/item_01/unskip`, () =>
        ++attempts === 1 ? rejected(502, "Bad gateway") : ok({ run: makeRun() }),
      ),
    );
    const { user } = renderPayRuns(editPath);

    const includeAda = async () => {
      await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
      await user.click(screen.getByRole("button", { name: "Include Employee" }));
    };
    await includeAda();
    expect(await screen.findByRole("alert")).toHaveTextContent(/We could not confirm the result/);
    await user.click(screen.getByRole("button", { name: "Refresh status" }));
    await waitFor(() => expect(reads.run).toBe(2));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await includeAda();

    await waitFor(() => expect(attempts).toBe(2));
  });

  it("marks a skipped employee and includes them again", async () => {
    serveSchedule();
    const reads = serveRun(makeRun({ items: [makeRunItem({ status: "skipped" })] }));
    const writes: Write[] = [];
    server.use(
      http.post(`${payroll}/runs/run_02/items/item_01/unskip`, recordTo(writes, { run: makeRun() })),
    );
    const { user } = renderPayRuns(editPath);

    const row = (await screen.findByText("Ada Lovelace")).closest("tr")!;
    expect(row).toHaveTextContent("Skipped");
    await user.click(within(row).getByRole("button", { name: "Actions for Ada Lovelace" }));
    expect(screen.queryByRole("button", { name: "Skip Employee" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Include Employee" }));

    await waitFor(() => expect(reads.run).toBe(2));
    expect(writes).toEqual([
      { method: "POST", path: "runs/run_02/items/item_01/unskip", body: {} },
    ]);
  });

  it("shows the employee's pay lines and adds a one-time earning", async () => {
    serveSchedule();
    const reads = serveRun();
    const writes: Write[] = [];
    server.use(
      http.post(`${payroll}/adjustments`, recordTo(writes, { adjustment: {}, run: {} })),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Add Adjustments" }));

    expect(await screen.findByText("Commission")).toBeInTheDocument();
    expect(screen.getByText("Income tax withheld")).toBeInTheDocument();
    // The employer's contribution is not part of the employee's pay.
    expect(screen.getAllByText("Alliance HMO")).toHaveLength(1);
    // Only adjustments can be removed; the salary comes from the hire.
    expect(screen.getByRole("button", { name: "Remove Commission" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Salary" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Earnings" }));
    await user.type(screen.getByLabelText(/^Name/), "Bonus");
    await user.type(screen.getByLabelText(/^Amount/), "$1,250.50");
    await user.click(screen.getByRole("button", { name: "Add Earning" }));

    expect(await screen.findByText("Earning Added")).toBeInTheDocument();
    expect(writes).toEqual([
      {
        method: "POST",
        path: "adjustments",
        body: {
          schedule_id: "sched_01",
          hire_id: "hire_03",
          kind: "earning",
          name: "Bonus",
          amount: "1250.50",
          one_time: true,
        },
      },
    ]);
    // The modal and the page both re-read the recomputed run.
    await waitFor(() => expect(reads.run).toBeGreaterThanOrEqual(4));
  });

  it("keeps the add form open with the API's reason when a tax line is refused", async () => {
    serveSchedule();
    serveRun();
    server.use(
      http.post(`${payroll}/adjustments`, () =>
        rejected(422, "Ada Lovelace is not on this schedule."),
      ),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Add Adjustments" }));
    await user.click(await screen.findByRole("button", { name: "Add Tax" }));
    await user.type(screen.getByLabelText(/^Name/), "Provincial tax");
    await user.type(screen.getByLabelText(/^Amount/), "300");
    await user.click(screen.getAllByRole("button", { name: "Add Tax" }).at(-1)!);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ada Lovelace is not on this schedule.",
    );
    expect(screen.queryByText("Tax Added")).not.toBeInTheDocument();
  });

  it("removes an adjustment from the employee's pay", async () => {
    serveSchedule();
    const reads = serveRun();
    const writes: Write[] = [];
    server.use(
      http.delete(`${payroll}/adjustments/adj_02`, recordTo(writes, { adjustment_id: "adj_02" })),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Add Adjustments" }));
    await user.click(await screen.findByRole("button", { name: "Remove Income tax withheld" }));

    await waitFor(() => expect(writes).toEqual([{ method: "DELETE", path: "adjustments/adj_02" }]));
    await waitFor(() => expect(reads.run).toBeGreaterThanOrEqual(4));
  });

  it("saves only the schedule fields that changed", async () => {
    const reads = serveSchedule();
    const writes: Write[] = [];
    server.use(http.patch(schedulePath, recordTo(writes)));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Edit Schedule" }));
    expect(screen.getByLabelText(/Tax Year Range/)).toHaveValue("01/01/2027 - 31/12/2027");
    const name = screen.getByLabelText(/Schedule Name/);
    await user.clear(name);
    await user.type(name, "Head office payroll");
    const group = screen.getByLabelText(/Payment Group/);
    await user.clear(group);
    await user.type(group, "Salaried staff");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(reads.schedule).toBe(2));
    expect(writes).toEqual([
      {
        method: "PATCH",
        path: "schedules/sched_01",
        body: { name: "Head office payroll", payment_group: "Salaried staff" },
      },
    ]);
    expect(screen.queryByText("Edit Payrun Schedule")).not.toBeInTheDocument();
  });

  it("shows the calendar year of the tax year the business picks", async () => {
    serveSchedule();
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Edit Schedule" }));
    await user.selectOptions(screen.getByRole("combobox", { name: /^Tax Year/ }), "2028");

    const range = screen.getByLabelText(/Tax Year Range/);
    expect(range).toHaveValue("01/01/2028 - 31/12/2028");
    expect(range).toBeDisabled();
    expect(screen.queryByText("The calendar year of the tax year.")).not.toBeInTheDocument();
  });

  it("keeps the schedule form open with the API's reason when a change is refused", async () => {
    serveSchedule();
    server.use(
      http.patch(schedulePath, () =>
        rejected(422, "Please check the highlighted fields and try again.", {
          frequency: "frequency cannot change after a run was processed.",
        }),
      ),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Edit Schedule" }));
    await user.selectOptions(screen.getByLabelText(/Payrun Frequency/), "weekly");
    await user.selectOptions(screen.getByLabelText(/Pay Period Start Day/), "monday");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "frequency cannot change after a run was processed.",
    );
    expect(screen.getByText("Edit Payrun Schedule")).toBeInTheDocument();
  });

  it("shimmers the page in its own shape while the schedule loads", async () => {
    server.use(http.get(schedulePath, () => delay("infinite")));
    const { container } = renderPayRuns(editPath);

    expect(await screen.findByRole("status", { name: "Loading pay run" })).toBeInTheDocument();
    expect(container.querySelector(".rolla-loader")).toBeNull();
    expect(screen.getByRole("heading", { name: "Edit Pay Run" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Gross" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change Wallet" })).not.toBeInTheDocument();
  });

  it("shows a spinner while the wallets to choose from load", async () => {
    serveSchedule();
    server.use(http.get(`${api}/wallets`, () => delay("infinite")));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Change Wallet" }));

    const loading = await screen.findByRole("status", { name: "Loading wallets" });
    expect(loading.querySelector(".rolla-loader")).not.toBeNull();
  });

  it("lists the frequencies the API offers", async () => {
    serveSchedule();
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Edit Schedule" }));
    const frequency = await screen.findByLabelText(/Payrun Frequency/);

    await waitFor(() =>
      expect(within(frequency).getAllByRole("option").map((option) => option.textContent)).toEqual(
        expect.arrayContaining(["Weekly", "Biweekly", "Semimonthly", "Monthly"]),
      ),
    );
  });

  it("asks for a start day when a monthly schedule changes to weekly", async () => {
    serveSchedule();
    const writes: Write[] = [];
    server.use(http.patch(schedulePath, recordTo(writes)));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Edit Schedule" }));
    await user.selectOptions(screen.getByLabelText(/Payrun Frequency/), "weekly");
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.selectOptions(screen.getByLabelText(/Pay Period Start Day/), "wednesday");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(writes).toEqual([
        {
          method: "PATCH",
          path: "schedules/sched_01",
          body: { frequency: "weekly", pay_period_start_day: "wednesday" },
        },
      ]),
    );
  });

  it("changes the wallet the schedule is paid from", async () => {
    serveSchedule();
    const writes: Write[] = [];
    server.use(
      http.get(`${api}/wallets`, () =>
        ok([
          { account_id: WALLET_ID, currency: "CAD", balance: "50000.0000", status: "active" },
          { account_id: "wallet_usd", currency: "USD", balance: "900.0000", status: "active" },
        ]),
      ),
      http.patch(schedulePath, recordTo(writes)),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Change Wallet" }));
    await user.click(await screen.findByRole("button", { name: /US Dollar \(USD\)/ }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    await waitFor(() =>
      expect(writes).toEqual([
        { method: "PATCH", path: "schedules/sched_01", body: { wallet_account_id: "wallet_usd" } },
      ]),
    );
  });

  it("adds eligible employees and shows why others cannot be added", async () => {
    const reads = serveSchedule();
    const writes: Write[] = [];
    server.use(
      http.get(`${schedulePath}/eligible-employees`, () =>
        ok({
          employees: [
            makePayrollEmployee({ hire_id: "hire_05", full_name: "Grace Hopper" }),
            makePayrollEmployee({
              hire_id: "hire_06",
              full_name: "Maya Chen",
              eligible: false,
              ineligible_reason: "Paid in USD; this schedule pays in CAD.",
            }),
          ],
        }),
      ),
      http.post(`${schedulePath}/employees`, recordTo(writes)),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Add Employee" }));
    expect(await screen.findByText("Paid in USD; this schedule pays in CAD.")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select Maya Chen" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Select Grace Hopper" }));
    const dialog = screen.getByText("Add Employee to Pay run").closest("section")!;
    await user.click(within(dialog).getByRole("button", { name: "Add Employee" }));

    await waitFor(() => expect(reads.schedule).toBe(2));
    expect(writes).toEqual([
      { method: "POST", path: "schedules/sched_01/employees", body: { hire_ids: ["hire_05"] } },
    ]);
    expect(screen.queryByText("Add Employee to Pay run")).not.toBeInTheDocument();
  });

  it("adds everyone picked, including people the search now hides", async () => {
    serveSchedule();
    const writes: Write[] = [];
    server.use(
      http.get(`${schedulePath}/eligible-employees`, () =>
        ok({
          employees: [
            makePayrollEmployee({ hire_id: "hire_05", full_name: "Grace Hopper" }),
            makePayrollEmployee({ hire_id: "hire_06", full_name: "Maya Chen" }),
          ],
        }),
      ),
      http.post(`${schedulePath}/employees`, recordTo(writes)),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Add Employee" }));
    await user.click(await screen.findByRole("checkbox", { name: "Select Grace Hopper" }));
    const dialog = screen.getByText("Add Employee to Pay run").closest("section")!;
    await user.type(within(dialog).getByPlaceholderText("Search employees"), "Maya");
    await user.click(screen.getByRole("checkbox", { name: "Select Maya Chen" }));
    await user.click(within(dialog).getByRole("button", { name: "Add Employee" }));

    await waitFor(() =>
      expect(writes).toEqual([
        {
          method: "POST",
          path: "schedules/sched_01/employees",
          body: { hire_ids: ["hire_05", "hire_06"] },
        },
      ]),
    );
  });

  it("keeps the picker open with the reason when adding is refused", async () => {
    serveSchedule();
    server.use(
      http.get(`${schedulePath}/eligible-employees`, () =>
        ok({ employees: [makePayrollEmployee({ hire_id: "hire_05", full_name: "Grace Hopper" })] }),
      ),
      http.post(`${schedulePath}/employees`, () =>
        rejected(422, "Please check the highlighted fields and try again.", {
          "hire_ids.hire_05": "Grace Hopper is paid weekly; this schedule is monthly.",
        }),
      ),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Add Employee" }));
    await user.click(await screen.findByRole("checkbox", { name: "Select Grace Hopper" }));
    const dialog = screen.getByText("Add Employee to Pay run").closest("section")!;
    await user.click(within(dialog).getByRole("button", { name: "Add Employee" }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Grace Hopper is paid weekly; this schedule is monthly.",
    );
  });

  it("removes an employee from the schedule", async () => {
    const reads = serveSchedule();
    const writes: Write[] = [];
    server.use(http.delete(`${schedulePath}/employees/hire_03`, recordTo(writes)));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Remove Employee" }));
    const confirm = screen.getAllByRole("button", { name: "Remove Employee" }).at(-1)!;
    await user.click(confirm);

    expect(await screen.findByText("Employee Removed")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "DELETE", path: "schedules/sched_01/employees/hire_03" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.schedule).toBe(2));
  });

  it("deletes the schedule and returns to Pay Runs", async () => {
    serveSchedule();
    const writes: Write[] = [];
    server.use(
      http.delete(schedulePath, recordTo(writes, { schedule_id: "sched_01" })),
      http.get(`${payroll}/schedules`, () => ok({ schedules: [] })),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Delete Schedule" }));
    const confirm = screen.getAllByRole("button", { name: "Delete Schedule" }).at(-1)!;
    await user.click(confirm);

    expect(await screen.findByText("Schedule Deleted")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "DELETE", path: "schedules/sched_01" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(location()).toHaveTextContent(/^\/payroll$/);
  });

  it("re-reads the schedule even when the remove confirmation is closed without Done", async () => {
    const reads = serveSchedule();
    server.use(http.delete(`${schedulePath}/employees/hire_03`, () => ok({})));
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Actions for Ada Lovelace" }));
    await user.click(screen.getByRole("button", { name: "Remove Employee" }));
    await user.click(screen.getAllByRole("button", { name: "Remove Employee" }).at(-1)!);
    expect(await screen.findByText("Employee Removed")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(reads.schedule).toBe(2));
  });

  it("returns to Pay Runs even when the delete confirmation is closed without Done", async () => {
    serveSchedule();
    server.use(
      http.delete(schedulePath, () => ok({ schedule_id: "sched_01" })),
      http.get(`${payroll}/schedules`, () => ok({ schedules: [] })),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Delete Schedule" }));
    await user.click(screen.getAllByRole("button", { name: "Delete Schedule" }).at(-1)!);
    expect(await screen.findByText("Schedule Deleted")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitFor(() => expect(location()).toHaveTextContent(/^\/payroll$/));
  });

  it("keeps the schedule when deleting is refused", async () => {
    serveSchedule();
    server.use(
      http.delete(schedulePath, () => rejected(409, "A pay run is being processed.")),
    );
    const { user } = renderPayRuns(editPath);

    await user.click(await screen.findByRole("button", { name: "Delete Schedule" }));
    await user.click(screen.getAllByRole("button", { name: "Delete Schedule" }).at(-1)!);

    expect(await screen.findByRole("alert")).toHaveTextContent("A pay run is being processed.");
    expect(screen.queryByText("Schedule Deleted")).not.toBeInTheDocument();
  });
});

describe("Pay run calendar", () => {
  it("opens on the next pay day's month and reads each month the business picks", async () => {
    serveSchedule();
    const months: (string | null)[] = [];
    server.use(
      http.get(`${schedulePath}/calendar`, ({ request }) => {
        const month = new URL(request.url).searchParams.get("month");
        months.push(month);
        return ok({
          month,
          periods: [
            { period_start: `${month}-01`, period_end: `${month}-28`, pay_date: `${month}-28` },
          ],
        });
      }),
    );
    const { user } = renderPayRuns("/payroll/pay-runs/sched_01/calendar");

    expect(await screen.findByText("February 2027")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("28")).toHaveClass("bg-[#3C329D]"));
    expect(screen.getAllByText("01")[0]).toHaveClass("bg-[#8B83A4]");

    await user.selectOptions(screen.getByLabelText("Select month"), "2");
    expect(await screen.findByText("March 2027")).toBeInTheDocument();
    await waitFor(() => expect(months).toEqual(["2027-02", "2027-03"]));
  });
});
