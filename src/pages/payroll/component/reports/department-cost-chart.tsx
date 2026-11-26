import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatMoney } from "../../common/format-money";
import type { departmentShares } from "./reports-view";

const COLORS = ["#4636F5", "#2F5BFF", "#93A3FA", "#C6CFFB", "#E6E9FB"];

/** Departments past the palette reuse its colours in order. */
const colorAt = (index: number) => COLORS[index % COLORS.length];

interface DepartmentCostChartProps {
  shares: ReturnType<typeof departmentShares>;
  currency: string;
}

/** Each department's share of the year's payroll cost, with a legend of the shares. */
export const DepartmentCostChart = ({ shares, currency }: DepartmentCostChartProps) => (
  <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
    <h2 className="body-md-semibold text-[#1D1A27]">Department Payroll Cost</h2>
    <div className="mt-2 h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={shares}
            dataKey="cost"
            nameKey="name"
            outerRadius={80}
            startAngle={90}
            endAngle={-270}
            stroke="none">
            {shares.map((share, index) => (
              <Cell key={share.name} fill={colorAt(index)} />
            ))}
          </Pie>
          <Tooltip formatter={(cost) => formatMoney(Number(cost), currency, 2)} />
        </PieChart>
      </ResponsiveContainer>
    </div>
    <ul aria-label="Department shares" className="mt-3 space-y-2">
      {shares.map((share, index) => (
        <li key={share.name} className="flex items-center gap-2 body-xs text-[#363146]">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: colorAt(index) }}
          />
          <span className="flex-1">{share.name}</span>
          <span>{share.share}%</span>
        </li>
      ))}
    </ul>
  </article>
);
