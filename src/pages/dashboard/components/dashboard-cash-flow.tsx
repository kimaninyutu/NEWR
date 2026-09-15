import { useEffect, useId, useRef, useState } from "react";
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
import type {
  DashboardCashFlow as DashboardCashFlowData,
  DashboardCashFlowPeriod,
} from "@/utils/lib/types/dashboard.types";
import { parseDashboardAmount } from "../dashboard-formatters";

const INFLOW_COLOR = "#0ca30c";
const OUTFLOW_COLOR = "#d03b3b";

interface DashboardCashFlowProps {
  cashFlow?: DashboardCashFlowData;
  periods: DashboardCashFlowPeriod[];
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  loading: boolean;
}

const formatMillions = (value: number) => {
  if (value === 0) return "0";
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}M`;
};

const getNiceMaximum = (value: number) => {
  if (value <= 0) return 1;

  const paddedValue = value * 1.1;
  const magnitude = 10 ** Math.floor(Math.log10(paddedValue));
  const normalized = paddedValue / magnitude;
  const niceNormalized =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return niceNormalized * magnitude;
};

const DashboardCashFlow = ({
  cashFlow,
  periods,
  selectedPeriod,
  onPeriodChange,
  loading,
}: DashboardCashFlowProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const gradientId = useId().replace(/:/g, "");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = periods.find(
    (period) => period.value === selectedPeriod,
  );
  const chartData = (cashFlow?.series ?? []).map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    inflow: parseDashboardAmount(bucket.inflow.amount) / 1_000_000,
    outflow: parseDashboardAmount(bucket.outflow.amount) / 1_000_000,
  }));
  const maximumValue = Math.max(
    0,
    ...chartData.flatMap((point) => [point.inflow, point.outflow]),
  );
  const yMaximum = getNiceMaximum(maximumValue);
  const yTicks = Array.from({ length: 5 }, (_, index) =>
    Number(((yMaximum / 4) * index).toPrecision(12)),
  );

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
            disabled={periods.length === 0}
            onClick={() => setIsOpen((open) => !open)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#EEEEF4] bg-[#F7F7F9] text-xs font-medium text-(--color-text-body) hover:bg-[#EEEEF4] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">
            {selectedOption?.label ?? cashFlow?.period_label ?? "—"}
            <span
              className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
              <ChevronDownIcon />
            </span>
          </button>

          {isOpen && periods.length > 0 && (
            <div className="absolute right-0 top-full mt-1 z-20 min-w-[140px] bg-white border border-[#EEEEF4] rounded-lg shadow-lg overflow-hidden">
              {periods.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onPeriodChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                    option.value === selectedPeriod
                      ? "bg-[#F7F7F9] font-semibold text-(--color-text-heading)"
                      : "text-(--color-text-body) hover:bg-[#F7F7F9]"
                  }`}>
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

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
        {loading ? (
          <div className="h-full w-full rounded bg-[#F7F7F9] animate-pulse" />
        ) : chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="body-sm text-(--color-text-caption)">
              No cash flow data yet
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient
                  id={`inflowFill-${gradientId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1">
                  <stop
                    offset="0%"
                    stopColor={INFLOW_COLOR}
                    stopOpacity={0.1}
                  />
                  <stop
                    offset="100%"
                    stopColor={INFLOW_COLOR}
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient
                  id={`outflowFill-${gradientId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1">
                  <stop
                    offset="0%"
                    stopColor={OUTFLOW_COLOR}
                    stopOpacity={0.1}
                  />
                  <stop
                    offset="100%"
                    stopColor={OUTFLOW_COLOR}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#e1e0d9" />
              <XAxis
                dataKey="label"
                axisLine={{ stroke: "#c3c2b7" }}
                tickLine={false}
                tick={{ fill: "#898781", fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatMillions}
                ticks={yTicks}
                domain={[0, yMaximum]}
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
                fill={`url(#inflowFill-${gradientId})`}
                dot={false}
                activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="outflow"
                name="Outflow"
                stroke={OUTFLOW_COLOR}
                strokeWidth={2}
                fill={`url(#outflowFill-${gradientId})`}
                dot={false}
                activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default DashboardCashFlow;
