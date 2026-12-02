import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/utils/utils";
import { formatMoney } from "../../common/format-money";
import { ShimmerBar } from "../../common/shimmer";
import type { departmentShares } from "./reports-view";

const COLORS = ["#4636F5", "#2F5BFF", "#93A3FA", "#C6CFFB", "#E6E9FB"];
const EMPTY_COLOR = "#EEEEF4";

/** Departments past the palette reuse its colours in order. */
const colorAt = (index: number) => COLORS[index % COLORS.length];

/** A whole grey ring: the chart's shape with nothing to share out. */
const EMPTY_RING = [{ name: "empty", cost: 1 }];

interface DepartmentCostChartProps {
  shares: ReturnType<typeof departmentShares>;
  /** Undefined for a year with no payroll. */
  currency: string | undefined;
  year: number;
  loading: boolean;
}

/** Each department's share of the year's payroll cost, with a legend of the shares. */
export const DepartmentCostChart = ({
  shares,
  currency,
  year,
  loading,
}: DepartmentCostChartProps) => {
  const empty = loading || shares.length === 0;

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
      <h2 className="body-md-semibold text-[#1D1A27]">Department Payroll Cost</h2>
      <div className={cn("mt-2 h-[200px]", loading && "animate-pulse")}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={empty ? EMPTY_RING : shares}
              dataKey="cost"
              nameKey="name"
              innerRadius={empty ? 56 : 0}
              outerRadius={80}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={!empty}>
              {(empty ? EMPTY_RING : shares).map((share, index) => (
                <Cell key={share.name} fill={empty ? EMPTY_COLOR : colorAt(index)} />
              ))}
            </Pie>
            {!empty && currency && (
              <Tooltip formatter={(cost) => formatMoney(Number(cost), currency, 2)} />
            )}
          </PieChart>
        </ResponsiveContainer>
      </div>
      {loading ? (
        <div className="mt-3 space-y-2">
          {[0, 1, 2].map((placeholder) => (
            <ShimmerBar key={placeholder} className="h-3 w-full" />
          ))}
        </div>
      ) : shares.length === 0 ? (
        <p className="mt-3 text-center body-xs text-[#514A68]">No department costs in {year}.</p>
      ) : (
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
      )}
    </article>
  );
};
