import { useState } from "react";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollReportsSummary } from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../common/payroll-loading";
import { usePayrollRead } from "../../common/use-payroll-read";
import { AvailableReports } from "./available-reports";
import { DepartmentCostChart } from "./department-cost-chart";
import { PayrollTrendChart } from "./payroll-trend-chart";
import { ReportFilters, type ReportYear } from "./report-filters";
import { departmentShares, reportCurrencies, taxSeries, trendSeries } from "./reports-view";
import { TaxBreakdownChart } from "./tax-breakdown-chart";

const ReportCharts = ({
  report,
  currency,
}: {
  report: PayrollReportsSummary;
  currency: string;
}) => (
  <>
    <section className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_392px]">
      <PayrollTrendChart data={trendSeries(report.months, currency)} currency={currency} />
      <DepartmentCostChart
        shares={departmentShares(report.departments, currency)}
        currency={currency}
      />
    </section>
    <TaxBreakdownChart data={taxSeries(report.months, currency)} currency={currency} />
  </>
);

/**
 * The Reports tab: one year's summary charted in one currency (amounts are
 * per wallet currency, never converted), and the downloadable reports.
 */
export const PayrollReports = () => {
  const [yearChoice, setYearChoice] = useState<ReportYear>("this-year");
  const [picked, setPicked] = useState<string>();
  const thisYear = new Date().getFullYear();
  const year = yearChoice === "this-year" ? thisYear : thisYear - 1;
  const report = usePayrollRead<PayrollReportsSummary>("reports/summary", { year });

  const currencies = report.data ? reportCurrencies(report.data) : [];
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
      ) : !report.data ? (
        <PayrollLoading label="Loading payroll reports" />
      ) : currency ? (
        <ReportCharts report={report.data} currency={currency} />
      ) : (
        <p className="border border-[#EEEEF4] bg-white px-6 py-10 text-center body-sm text-[#514A68]">
          No payroll was paid in {year}.
        </p>
      )}
      <AvailableReports />
    </div>
  );
};
