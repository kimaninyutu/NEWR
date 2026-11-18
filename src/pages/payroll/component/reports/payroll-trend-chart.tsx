import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis } from "./chart-axis";
import { ChartCard } from "./chart-card";
import { payrollTrend, type ReportPeriod } from "./data";

const SERIES = [
  { key: "inflow", label: "Inflow", color: "#0CA30C" },
  { key: "outflow", label: "Outflow", color: "#2F6BFF" },
] as const;

export const PayrollTrendChart = () => {
  const [period, setPeriod] = useState<ReportPeriod>("this-year");

  return (
    <ChartCard
      title="Monthly Payroll Trend"
      legend={SERIES.map(({ label, color }) => ({ label, color }))}
      period={period}
      onPeriodChange={setPeriod}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={payrollTrend[period]} margin={{ left: -16, right: 8 }}>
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
          <Tooltip formatter={chartAxis.formatTooltip} />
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
