import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ChevronDownIcon } from "@/components/shared/icons";

// Status tokens (reserved meaning: inflow = good, outflow = critical) —
// see the dataviz skill's color-formula: a series that *means* good/bad
// wears status colors, not the general categorical palette.
const INFLOW_COLOR = "#0ca30c";
const OUTFLOW_COLOR = "#d03b3b";

interface CashFlowPoint {
  month: string;
  inflow: number;
  outflow: number;
}

const cashFlowData: CashFlowPoint[] = [
  { month: "Jan", inflow: 0.5, outflow: 0.2 },
  { month: "Feb", inflow: 3, outflow: 1 },
  { month: "Mar", inflow: 10, outflow: 4 },
  { month: "Apr", inflow: 14, outflow: 7 },
  { month: "May", inflow: 15.5, outflow: 9 },
  { month: "Jun", inflow: 15, outflow: 9.5 },
  { month: "Jul", inflow: 14, outflow: 8 },
  { month: "Aug", inflow: 15, outflow: 9 },
  { month: "Sep", inflow: 17, outflow: 12 },
  { month: "Oct", inflow: 18.5, outflow: 15 },
  { month: "Nov", inflow: 19.5, outflow: 18 },
  { month: "Dec", inflow: 20, outflow: 20 },
];

const formatMillions = (value: number) => (value === 0 ? "0" : `${value}M`);

const RANGE_OPTIONS = [
  "Last Year",
  "This Month",
  "Last Week",
  "This Week",
] as const;
type RangeOption = (typeof RANGE_OPTIONS)[number];

const DashboardCashFlow = () => {
  const [range, setRange] = useState<RangeOption>("Last Year");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex-1 w-full flex flex-col gap-1 rounded bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <p className="body-md font-semibold text-(--color-text-heading)">
            Cash Flow
          </p>
          <span className="body-xs text-(--color-text-caption)">
            (USD equivalent)
          </span>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#EEEEF4] bg-[#F7F7F9] text-xs font-medium text-(--color-text-body) hover:bg-[#EEEEF4] transition-colors cursor-pointer">
            {range}
            <span
              className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
              <ChevronDownIcon />
            </span>
          </button>

          {isOpen && (
            <div className="absolute right-0 top-full mt-1 z-20 min-w-[140px] bg-white border border-[#EEEEF4] rounded-lg shadow-lg overflow-hidden">
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setRange(option);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                    option === range
                      ? "bg-[#F7F7F9] font-semibold text-(--color-text-heading)"
                      : "text-(--color-text-body) hover:bg-[#F7F7F9]"
                  }`}>
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend — a colored dot + label per series, the dependable identity channel */}
      <div className="flex items-center gap-4 mb-2">
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: INFLOW_COLOR }}
          />
          <span className="body-xs text-(--color-text-caption)">Inflow</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: OUTFLOW_COLOR }}
          />
          <span className="body-xs text-(--color-text-caption)">Outflow</span>
        </div>
      </div>

      <div className="w-full h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={cashFlowData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="inflowFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={INFLOW_COLOR} stopOpacity={0.1} />
                <stop offset="100%" stopColor={INFLOW_COLOR} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outflowFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={OUTFLOW_COLOR} stopOpacity={0.1} />
                <stop offset="100%" stopColor={OUTFLOW_COLOR} stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#e1e0d9"
              strokeDasharray="0"
            />
            <XAxis
              dataKey="month"
              axisLine={{ stroke: "#c3c2b7" }}
              tickLine={false}
              tick={{ fill: "#898781", fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(v) => (v === 0 ? "0" : `${v}M`)}
              ticks={[0, 5, 10, 15, 20]}
              domain={[0, 20]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#898781", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ stroke: "#c3c2b7", strokeWidth: 1 }}
              content={({ active, payload, label }) => {
                if (!active || !payload || payload.length === 0) return null;

                return (
                  <div className="bg-white border border-[#EEEEF4] rounded-lg shadow-lg px-3 py-2.5 text-xs">
                    <p className="font-semibold text-(--color-text-heading) mb-1.5">
                      {label}
                    </p>
                    {payload.map((entry) => (
                      <div
                        key={String(entry.dataKey)}
                        className="flex items-center gap-2 py-0.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-(--color-text-caption) capitalize">
                          {entry.name}
                        </span>
                        <span className="font-semibold text-(--color-text-body) ml-auto">
                          {formatMillions(Number(entry.value))}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="inflow"
              name="Inflow"
              stroke={INFLOW_COLOR}
              strokeWidth={2}
              fill="url(#inflowFill)"
              dot={false}
              activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="outflow"
              name="Outflow"
              stroke={OUTFLOW_COLOR}
              strokeWidth={2}
              fill="url(#outflowFill)"
              dot={false}
              activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DashboardCashFlow;
