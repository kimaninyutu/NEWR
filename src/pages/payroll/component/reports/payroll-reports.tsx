import { AvailableReports } from "./available-reports";
import { DepartmentCostChart } from "./department-cost-chart";
import { PayrollTrendChart } from "./payroll-trend-chart";
import { TaxBreakdownChart } from "./tax-breakdown-chart";

export const PayrollReports = () => (
  <div className="space-y-8 py-8">
    <section className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_392px]">
      <PayrollTrendChart />
      <DepartmentCostChart />
    </section>
    <TaxBreakdownChart />
    <AvailableReports />
  </div>
);
