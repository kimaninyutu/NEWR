import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis } from "./chart-axis";
import { ChartCard } from "./chart-card";
import type { taxSeries } from "./reports-view";

const SERIES = [
  { key: "gross", label: "Gross", color: "#4636F5" },
  { key: "tax", label: "Tax", color: "#E3CCFA" },
  { key: "net", label: "Net", color: "#93A3FA" },
] as const;

interface TaxBreakdownChartProps {
  data: ReturnType<typeof taxSeries>;
  currency: string;
}

/** Each month's pay before tax, the tax, and what was left. */
export const TaxBreakdownChart = ({ data, currency }: TaxBreakdownChartProps) => {
  const axis = chartAxis(currency);

  return (
    <ChartCard
      title="Tax and Deductions Breakdown"
      currency={currency}
      legend={SERIES.map(({ label, color }) => ({ label, color }))}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 8 }} barGap={6} barCategoryGap="30%">
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#E5E5EA" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axis.tick} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={axis.tick}
            tickFormatter={axis.formatValue}
          />
          <Tooltip formatter={axis.formatTooltip} cursor={{ fill: "#F8FAFC" }} />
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
