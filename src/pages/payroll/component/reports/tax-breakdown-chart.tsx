import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis } from "./chart-axis";
import { ChartCard } from "./chart-card";
import { taxBreakdown, type ReportPeriod } from "./data";

const SERIES = [
  { key: "gross", label: "Gross", color: "#4636F5" },
  { key: "tax", label: "Tax", color: "#E3CCFA" },
  { key: "net", label: "Net", color: "#93A3FA" },
] as const;

export const TaxBreakdownChart = () => {
  const [period, setPeriod] = useState<ReportPeriod>("this-year");

  return (
    <ChartCard
      title="Tax and Deductions Breakdown"
      legend={SERIES.map(({ label, color }) => ({ label, color }))}
      period={period}
      onPeriodChange={setPeriod}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={taxBreakdown[period]}
          margin={{ left: -16, right: 8 }}
          barGap={6}
          barCategoryGap="30%">
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#E5E5EA" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={chartAxis.tick} />
          <YAxis
            ticks={chartAxis.ticks}
            domain={chartAxis.domain}
            axisLine={false}
            tickLine={false}
            tick={chartAxis.tick}
            tickFormatter={chartAxis.formatValue}
          />
          <Tooltip formatter={chartAxis.formatTooltip} cursor={{ fill: "#F8FAFC" }} />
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
