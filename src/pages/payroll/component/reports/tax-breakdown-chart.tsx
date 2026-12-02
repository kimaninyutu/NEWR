import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis } from "./chart-axis";
import { ChartCard } from "./chart-card";
import { hasAmounts, type taxSeries } from "./reports-view";

const SERIES = [
  { key: "gross", label: "Gross", color: "#4636F5" },
  { key: "tax", label: "Tax", color: "#E3CCFA" },
  { key: "deductions", label: "Deductions", color: "#C3B8F7" },
  { key: "net", label: "Net", color: "#93A3FA" },
] as const;

interface TaxBreakdownChartProps {
  data: ReturnType<typeof taxSeries>;
  /** Undefined while loading, or for a year with no payroll. */
  currency: string | undefined;
  loading: boolean;
}

/** Each month's pay before anything is taken, the tax, the deductions, and what was left. */
export const TaxBreakdownChart = ({ data, currency, loading }: TaxBreakdownChartProps) => {
  const hasData = hasAmounts(data);
  const axis = chartAxis(currency, hasData);

  return (
    <ChartCard
      title="Tax and Deductions Breakdown"
      currency={currency}
      loading={loading}
      legend={SERIES.map(({ label, color }) => ({ label, color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 8 }} barGap={6} barCategoryGap="30%">
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#E5E5EA" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axis.tick} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={axis.valueTick}
            domain={axis.valueDomain}
            tickFormatter={axis.formatValue}
          />
          {hasData && <Tooltip formatter={axis.formatTooltip} cursor={{ fill: "#F8FAFC" }} />}
          {SERIES.map((series) => (
            <Bar
              key={series.key}
              dataKey={series.key}
              name={series.label}
              fill={series.color}
              barSize={8}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};
