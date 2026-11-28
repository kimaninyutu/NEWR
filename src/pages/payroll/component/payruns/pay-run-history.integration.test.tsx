import { delay, http } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { ok, payroll, recordTo, rejected, type Write } from "@/test/mocks/payroll-api";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makePayrollMetadata, makeRunListItem, makeSchedule } from "@/test/factories/payroll";
import type { PayrollRunListItem } from "@/utils/lib/types/payroll.types";
import PayRuns from "./payruns";

// Built from Hiring_API.md: "Payroll" → Pay run history, Skip a pay run,
// Cancel a pay run and Reopen a cancelled pay run.

const upcoming = makeRunListItem({
  run_id: "run_03",
  period_start: "2027-03-01",
  period_end: "2027-03-31",
  pay_date: "2027-03-31",
  cut_off_date: "2027-03-29",
});
/** Cancelled, and today (20 Feb) is before its cut-off: it can be reopened. */
const reopenable = makeRunListItem({ status: "cancelled" });
const completed = makeRunListItem({
  run_id: "run_01",
  period_start: "2027-01-01",
  period_end: "2027-01-31",
  pay_date: "2027-01-31",
  cut_off_date: "2027-01-27",
  status: "completed",
});
/** Cancelled, but its cut-off has passed. */
const lapsed = makeRunListItem({
  run_id: "run_00",
  period_start: "2026-12-01",
  period_end: "2026-12-31",
  pay_date: "2026-12-31",
  cut_off_date: "2026-12-28",
  status: "cancelled",
});

/** Serves the tab, recording each history query and how often the schedules are read. */
function serveHistory(
  runs: PayrollRunListItem[] = [upcoming, reopenable, completed, lapsed],
  pagination = { page: 1, limit: 10, total: runs.length, total_pages: 1 },
) {
  const reads = { schedules: 0, runs: [] as URLSearchParams[] };
  server.use(
    http.get(`${payroll}/schedules`, () => {
      reads.schedules++;
      return ok({ schedules: [makeSchedule()] });
    }),
    http.get(`${payroll}/runs`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      reads.runs.push(query);
      return ok({ runs, pagination: { ...pagination, page: Number(query.get("page")) } });
    }),
  );
  return reads;
}

const renderPayRuns = () =>
  renderWithProviders(<PayRuns />, { preloadedState: { business: makeBusinessState() } });

const historyTable = async () =>
  (await screen.findByRole("heading", { name: "Pay Runs" })).closest("div")!;

const actionsFor = (cycle: string) => `Actions for Monthly payroll ${cycle}`;

// Status names and the status filters come from the payroll metadata.
beforeEach(() => {
  server.use(http.get(`${payroll}/metadata`, () => ok(makePayrollMetadata())));
});

describe("Pay run history", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 1, 20, 12, 0));
  });
  afterEach(() => vi.useRealTimers());

  it("lists the business's pay runs, ten to a page", async () => {
    const reads = serveHistory();
    renderPayRuns();

    const row = (await screen.findByText("01/03/27 - 31/03/27")).closest("tr")!;
    expect(row).toHaveTextContent("Monthly payroll");
    expect(row).toHaveTextContent("31/03/27");
    // The API's name for a run waiting to be processed.
    expect(row).toHaveTextContent("Scheduled");
    expect(screen.getByText("01/01/27 - 31/01/27").closest("tr")).toHaveTextContent("Completed");
    expect(reads.runs[0].get("page")).toBe("1");
    expect(reads.runs[0].get("limit")).toBe("10");
  });

  it("shimmers the table until the runs arrive", async () => {
    serveHistory();
    server.use(http.get(`${payroll}/runs`, () => delay("infinite")));
    renderPayRuns();

    expect(
      await screen.findByRole("status", { name: "Loading pay run history" }),
    ).toBeInTheDocument();
  });

  it("searches once typing stops and filters by status, back on the first page", async () => {
    const reads = serveHistory([upcoming], { page: 1, limit: 10, total: 25, total_pages: 3 });
    const { user } = renderPayRuns();

    await screen.findByText("01/03/27 - 31/03/27");
    await user.click(screen.getByRole("button", { name: "2" }));
    await waitFor(() => expect(reads.runs.at(-1)?.get("page")).toBe("2"));

    await user.type(screen.getByPlaceholderText("Search pay run"), "Monthly");
    await waitFor(() => expect(reads.runs.at(-1)?.get("search")).toBe("Monthly"));
    expect(reads.runs.at(-1)?.get("page")).toBe("1");
    expect(reads.runs.map((query) => query.get("search")).filter(Boolean)).toEqual(["Monthly"]);

    await user.click(screen.getByRole("button", { name: "Filter" }));
    const statuses = screen.getByRole("listbox", { name: "Filter by status" });
    await user.click(within(statuses).getByRole("option", { name: "Cancelled" }));
    expect(screen.getByRole("button", { name: "Filter: Cancelled" })).toBeInTheDocument();
    await waitFor(() => expect(reads.runs.at(-1)?.get("status")).toBe("cancelled"));
  });

  it("offers actions only where the API allows them", async () => {
    serveHistory();
    const { user } = renderPayRuns();
    const history = within(await historyTable());

    await user.click(
      await history.findByRole("button", { name: actionsFor("01/03/27 - 31/03/27") }),
    );
    expect(history.getByRole("button", { name: "Skip pay run" })).toBeInTheDocument();
    expect(history.getByRole("button", { name: "Cancel pay run" })).toBeInTheDocument();
    expect(history.queryByRole("button", { name: "Reopen pay run" })).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: actionsFor("01/02/27 - 28/02/27") }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: actionsFor("01/01/27 - 31/01/27") }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: actionsFor("01/12/26 - 31/12/26") }),
    ).not.toBeInTheDocument();
  });

  it("skips the upcoming run and reads the tab again", async () => {
    const reads = serveHistory();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/runs/run_03/skip`, recordTo(writes, { run: upcoming })));
    const { user } = renderPayRuns();
    const history = within(await historyTable());

    await user.click(
      await history.findByRole("button", { name: actionsFor("01/03/27 - 31/03/27") }),
    );
    await user.click(history.getByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));

    expect(await screen.findByText("Pay Run Skipped")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_03/skip" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.schedules).toBe(2));
    await waitFor(() => expect(reads.runs).toHaveLength(2));
  });

  it("reads the history again after a run is skipped from its card", async () => {
    const reads = serveHistory();
    server.use(http.post(`${payroll}/runs/run_02/skip`, recordTo([], { run: upcoming })));
    const { user } = renderPayRuns();

    const card = (await screen.findByRole("heading", { name: "Monthly payroll" })).closest(
      "article",
    )!;
    await user.click(within(card).getByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));
    await user.click(await screen.findByRole("button", { name: "Done" }));

    await waitFor(() => expect(reads.runs).toHaveLength(2));
  });

  it("cancels the upcoming run, saying it can be reopened until the cut-off", async () => {
    const reads = serveHistory();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/runs/run_03/cancel`, recordTo(writes, { run: upcoming })));
    const { user } = renderPayRuns();
    const history = within(await historyTable());

    await user.click(
      await history.findByRole("button", { name: actionsFor("01/03/27 - 31/03/27") }),
    );
    await user.click(history.getByRole("button", { name: "Cancel pay run" }));
    expect(screen.getByText(/reopen it from Pay Run history until 29\/03\/2027/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel Pay Run" }));

    expect(await screen.findByText("Pay Run Cancelled")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_03/cancel" }]);
    // The tab reads again as soon as the cancel succeeds.
    await waitFor(() => expect(reads.schedules).toBe(2));
    await waitFor(() => expect(reads.runs).toHaveLength(2));
  });

  it("keeps the search, filter and page when it reads the history again after an action", async () => {
    const reads = serveHistory([upcoming], { page: 1, limit: 10, total: 25, total_pages: 3 });
    server.use(http.post(`${payroll}/runs/run_03/skip`, recordTo([], { run: upcoming })));
    const { user } = renderPayRuns();

    await screen.findByText("01/03/27 - 31/03/27");
    await user.type(screen.getByPlaceholderText("Search pay run"), "Monthly");
    await waitFor(() => expect(reads.runs.at(-1)?.get("search")).toBe("Monthly"));
    await user.click(screen.getByRole("button", { name: "2" }));
    await waitFor(() => expect(reads.runs.at(-1)?.get("page")).toBe("2"));
    const before = reads.runs.length;

    const history = within(await historyTable());
    await user.click(
      await history.findByRole("button", { name: actionsFor("01/03/27 - 31/03/27") }),
    );
    await user.click(history.getByRole("button", { name: "Skip pay run" }));
    await user.click(screen.getByRole("button", { name: "Skip Schedule" }));
    await screen.findByText("Pay Run Skipped");

    await waitFor(() => expect(reads.runs.length).toBeGreaterThan(before));
    const again = reads.runs.at(-1)!;
    expect(again.get("search")).toBe("Monthly");
    expect(again.get("page")).toBe("2");
    expect(screen.getByPlaceholderText("Search pay run")).toHaveValue("Monthly");
  });

  it("reopens a cancelled run before its cut-off and reads the tab again", async () => {
    const reads = serveHistory();
    const writes: Write[] = [];
    server.use(http.post(`${payroll}/runs/run_02/reopen`, recordTo(writes, { run: reopenable })));
    const { user } = renderPayRuns();
    const history = within(await historyTable());

    await user.click(
      await history.findByRole("button", { name: actionsFor("01/02/27 - 28/02/27") }),
    );
    expect(history.queryByRole("button", { name: "Skip pay run" })).not.toBeInTheDocument();
    await user.click(history.getByRole("button", { name: "Reopen pay run" }));
    expect(screen.getByText(/takes the place of the next period/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reopen Pay Run" }));

    expect(await screen.findByText("Pay Run Reopened")).toBeInTheDocument();
    expect(writes).toEqual([{ method: "POST", path: "runs/run_02/reopen" }]);
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(reads.schedules).toBe(2));
    await waitFor(() => expect(reads.runs).toHaveLength(2));
  });

  it("stops offering reopen once the cut-off day has ended in UTC, as the API decides", async () => {
    // 8pm on the cut-off day (Feb 24) in Toronto is already Feb 25 in UTC.
    vi.stubEnv("TZ", "America/Toronto");
    vi.setSystemTime(new Date("2027-02-25T01:00:00Z"));
    serveHistory();
    renderPayRuns();

    const history = within(await historyTable());
    await history.findByText("01/02/27 - 28/02/27");

    // A cancelled run past its cut-off has no action left.
    expect(
      history.queryByRole("button", { name: actionsFor("01/02/27 - 28/02/27") }),
    ).not.toBeInTheDocument();
  });

  it("offers reopen until the cut-off day ends in UTC", async () => {
    // Feb 25 in Lagos is still Feb 24 in UTC.
    vi.stubEnv("TZ", "Africa/Lagos");
    vi.setSystemTime(new Date("2027-02-24T23:30:00Z"));
    serveHistory();
    const { user } = renderPayRuns();

    await user.click(
      await screen.findByRole("button", { name: actionsFor("01/02/27 - 28/02/27") }),
    );
    expect(screen.getByRole("button", { name: "Reopen pay run" })).toBeInTheDocument();
  });

  it("keeps the reopen dialog with the API's reason when it is refused", async () => {
    const reads = serveHistory();
    server.use(
      http.post(`${payroll}/runs/run_02/reopen`, () =>
        rejected(409, "A later pay run has already ended."),
      ),
    );
    const { user } = renderPayRuns();

    await user.click(
      await screen.findByRole("button", { name: actionsFor("01/02/27 - 28/02/27") }),
    );
    await user.click(screen.getByRole("button", { name: "Reopen pay run" }));
    await user.click(screen.getByRole("button", { name: "Reopen Pay Run" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A later pay run has already ended.",
    );
    expect(screen.queryByText("Pay Run Reopened")).not.toBeInTheDocument();
    // The list was out of date: read it again so it shows what the API allows.
    await waitFor(() => expect(reads.runs).toHaveLength(2));
  });

  it("keeps the page numbers while another page loads", async () => {
    serveHistory([upcoming], { page: 1, limit: 10, total: 25, total_pages: 3 });
    const { user } = renderPayRuns();

    await screen.findByText("01/03/27 - 31/03/27");
    server.use(http.get(`${payroll}/runs`, () => delay("infinite")));
    await user.click(screen.getByRole("button", { name: "2" }));

    expect(await screen.findByRole("status", { name: "Loading pay run history" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
  });

  it("says so when no pay run matches", async () => {
    serveHistory([]);
    renderPayRuns();

    const table = await historyTable();
    expect(await within(table).findByText("No pay runs found")).toBeInTheDocument();
  });
});
