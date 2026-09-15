import { PieChart, Pie, Cell, Tooltip } from "recharts";
import type { DashboardCurrencyAllocation as Allocation } from "@/utils/lib/types/dashboard.types";

const ALLOCATION_COLORS: Record<string, string> = {
  USD: "#436BDE",
  CAD: "#E95A79",
  GBP: "#E99B42",
  NGN: "#078900",
};

const FALLBACK_COLORS = [
  "#7C5CE7",
  "#28A7A1",
  "#D06BAD",
  "#667085",
  "#B7791F",
];

interface DashboardCurrencyAllocationProps {
  allocation: Allocation[];
  loading: boolean;
}

const getAllocationColor = (currency: string, index: number) =>
  ALLOCATION_COLORS[currency] ??
  FALLBACK_COLORS[index % FALLBACK_COLORS.length];

const DashboardCurrencyAllocation = ({
  allocation,
  loading,
}: DashboardCurrencyAllocationProps) => {
  return (
    <div className="flex flex-col gap-4 w-full md:w-[393px] rounded bg-white p-6">
      <p className="body-md font-semibold text-(--color-text-heading)">
        Currency Allocation
      </p>

      {loading ? (
        <div className="h-[120px] rounded bg-[#F7F7F9] animate-pulse" />
      ) : allocation.length === 0 ? (
        <div className="h-[120px] flex items-center justify-center">
          <p className="body-sm text-(--color-text-caption)">
            No currency balances yet
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-6">
          <div className="w-[120px] h-[120px] shrink-0">
            <PieChart width={120} height={120}>
              <Pie
                data={allocation}
                dataKey="percentage"
                nameKey="currency"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={58}
                paddingAngle={3}
                stroke="none">
                {allocation.map((slice, index) => (
                  <Cell
                    key={slice.currency}
                    fill={getAllocationColor(slice.currency, index)}
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const slice = payload[0].payload as Allocation;
                  const index = allocation.findIndex(
                    (item) => item.currency === slice.currency,
                  );

                  return (
                    <div className="bg-white border border-[#EEEEF4] rounded-lg shadow-lg px-3 py-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: getAllocationColor(
                              slice.currency,
                              Math.max(index, 0),
                            ),
                          }}
                        />
                        <span className="text-(--color-text-caption)">
                          {slice.currency}
                        </span>
                        <span className="font-semibold text-(--color-text-body) ml-auto">
                          {slice.percentage}%
                        </span>
                      </div>
                    </div>
                  );
                }}
              />
            </PieChart>
          </div>

          <div className="flex flex-col gap-3">
            {allocation.map((slice, index) => (
              <div key={slice.currency} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: getAllocationColor(slice.currency, index),
                  }}
                />
                <span className="body-sm text-(--color-text-body)">
                  {slice.currency} ({slice.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardCurrencyAllocation;
