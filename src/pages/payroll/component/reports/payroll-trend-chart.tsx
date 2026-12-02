import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis } from "./chart-axis";
import { ChartCard } from "./chart-card";
import { hasAmounts, type trendSeries } from "./reports-view";

const SERIES = [
  { key: "totalCost", label: "Total Cost", color: "#2F6BFF" },
  { key: "net", label: "Net Pay", color: "#0CA30C" },
] as const;

interface PayrollTrendChartProps {
  data: ReturnType<typeof trendSeries>;
  /** Undefined while loading, or for a year with no payroll. */
  currency: string | undefined;
  loading: boolean;
}

/** What the business spent on payroll each month, and what employees received. */
export const PayrollTrendChart = ({ data, currency, loading }: PayrollTrendChartProps) => {
  const hasData = hasAmounts(data);
  const axis = chartAxis(currency, hasData);

  return (
    <ChartCard
      title="Monthly Payroll Trend"
      currency={currency}
      loading={loading}
      legend={SERIES.map(({ label, color }) => ({ label, color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#E5E5EA" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axis.tick} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={axis.valueTick}
            domain={axis.valueDomain}
            tickFormatter={axis.formatValue}
          />
          {hasData && <Tooltip formatter={axis.formatTooltip} />}
          {SERIES.map((series) => (
            <Line
              key={series.key}
              type="monotone"
              dataKey={series.key}
              name={series.label}
              stroke={series.color}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};
