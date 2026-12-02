import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DashboardSummary } from "@/utils/lib/types/dashboard.types";
import DashboardStats from "./dashboard-stats";

// `summary` as "Dashboard: next pay run" in Hiring_API.md returns it.
const summary = (overrides: Partial<DashboardSummary> = {}): DashboardSummary => ({
  total_balance: {
    currency: "USD",
    amount: "37000.00",
    by_currency: [],
    change_percentage: null,
  },
  monthly_revenue: {
    currency: "USD",
    amount: "0.00",
    by_currency: [],
    period: "2026-11",
    previous_period_amount: "0.00",
    change_percentage: null,
  },
  outstanding_invoices: {
    currency: "USD",
    amount: "0.00",
    by_currency: [],
    invoice_count: 0,
    overdue_count: 0,
    change_percentage: null,
  },
  next_payroll_run: {
    run_id: "run_02",
    schedule_id: "sched_01",
    schedule_name: "Monthly payroll",
    period_start: "2027-02-01",
    period_end: "2027-02-28",
    pay_date: "2027-02-28",
    employee_count: 1,
    currency: "CAD",
    total_cost: "10360.0000",
    net: "8920.0000",
  },
  ...overrides,
});

describe("DashboardStats", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 1, 23));
  });
  afterEach(() => vi.useRealTimers());

  it("shows the next pay run's days to go, total cost and team size", () => {
    render(<DashboardStats summary={summary()} loading={false} />);
    expect(screen.getByText("Next Payroll Run")).toBeInTheDocument();
    expect(screen.getByText("5 Days")).toBeInTheDocument();
    expect(screen.getByText("CA$10.4K · 1 employee")).toBeInTheDocument();
  });

  it("hides the card when there is no upcoming pay run", () => {
    render(<DashboardStats summary={summary({ next_payroll_run: null })} loading={false} />);
    expect(screen.queryByText("Next Payroll Run")).not.toBeInTheDocument();
  });
});
