import { useState } from "react";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollReportsSummary, PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { LoadingStatus } from "../../common/shimmer";
import { usePayrollRead } from "../../common/use-payroll-read";
import { AvailableReports } from "./available-reports";
import { DepartmentCostChart } from "./department-cost-chart";
import { PayrollTrendChart } from "./payroll-trend-chart";
import { ReportFilters, type ReportYear } from "./report-filters";
import { departmentShares, reportCurrencies, taxSeries, trendSeries } from "./reports-view";
import { TaxBreakdownChart } from "./tax-breakdown-chart";

interface ReportChartsProps {
  /** Undefined while it loads: the charts are drawn empty and pulse. */
  report: PayrollReportsSummary | undefined;
  /** Undefined while loading, or for a year with no payroll. */
  currency: string | undefined;
  year: number;
}

/** The three charts, always drawn: empty while loading, at zero for an empty year. */
export const ReportCharts = ({ report, currency, year }: ReportChartsProps) => {
  const loading = !report;
  const months = report && currency ? report.months : [];
  const departments = report && currency ? report.departments : [];

  return (
    <>
      {loading && <LoadingStatus label="Loading payroll reports" />}
      <section className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_392px]">
        <PayrollTrendChart
          data={trendSeries(months, currency ?? "")}
          currency={currency}
          loading={loading}
        />
        <DepartmentCostChart
          shares={departmentShares(departments, currency ?? "")}
          currency={currency}
          year={year}
          loading={loading}
        />
      </section>
      <TaxBreakdownChart
        data={taxSeries(months, currency ?? "")}
        currency={currency}
        loading={loading}
      />
    </>
  );
};

/**
 * The Reports tab: one year's summary charted in one currency (the API totals
 * per wallet currency, converting other-currency pay at each run's locked
 * rate), starting on the business's main wallet currency, and the
 * downloadable reports.
 */
export const PayrollReports = () => {
  const [yearChoice, setYearChoice] = useState<ReportYear>("this-year");
  const [picked, setPicked] = useState<string>();
  const thisYear = new Date().getFullYear();
  const year = yearChoice === "this-year" ? thisYear : thisYear - 1;
  const report = usePayrollRead<PayrollReportsSummary>("reports/summary", { year });
  // The schedules' wallets say which currency to start on. Without them the
  // report is still charted, ordered by cost.
  const schedules = usePayrollRead<{ schedules: PayrollSchedule[] }>("schedules");
  const shownReport = schedules.data || schedules.error ? report.data : undefined;

  const currencies = shownReport ? reportCurrencies(shownReport, schedules.data?.schedules ?? []) : [];
  const currency = picked && currencies.includes(picked) ? picked : currencies[0];

  return (
    <div className="space-y-8 py-8">
      <ReportFilters
        year={yearChoice}
        onYear={setYearChoice}
        currencies={currencies}
        currency={currency}
        onCurrency={setPicked}
      />
      {report.error ? (
        <ReadError error={report.error} onRetry={report.reload} />
      ) : (
        <ReportCharts report={shownReport} currency={currency} year={year} />
      )}
      <AvailableReports />
    </div>
  );
};
