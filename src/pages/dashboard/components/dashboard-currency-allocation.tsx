import { PieChart, Pie, Cell, Tooltip } from "recharts";

// Nominal categorical (currency identity) — fixed hue-order slots from the
// dataviz skill's validated palette (blue / magenta / yellow), validated
// pairwise with --pairs all since donut slices all sit adjacent to each other.
const ALLOCATION_COLORS: Record<string, string> = {
  USD: "#436BDE",
  CAD: "#E95A79",
  GBP: "#E99B42",
  NGN: "#078900",
};

interface AllocationSlice {
  currency: "USD" | "CAD" | "GBP" | "NGN";
  percent: number;
}

const allocationData: AllocationSlice[] = [
  { currency: "USD", percent: 60 },
  { currency: "CAD", percent: 50 },
  { currency: "GBP", percent: 10 },
  { currency: "NGN", percent: 80 },
];

const DashboardCurrencyAllocation = () => {
  return (
    <div className="flex flex-col gap-4 w-full md:w-[393px] rounded bg-white p-6">
      <p className="body-md font-semibold text-(--color-text-heading)">
        Currency Allocation
      </p>

      <div className="flex items-center justify-between gap-6">
        <div className="w-[120px] h-[120px] shrink-0">
          <PieChart width={120} height={120}>
            <Pie
              data={allocationData}
              dataKey="percent"
              nameKey="currency"
              cx="50%"
              cy="50%"
              innerRadius={38}
              outerRadius={58}
              paddingAngle={3}
              stroke="none">
              {allocationData.map((slice) => (
                <Cell
                  key={slice.currency}
                  fill={ALLOCATION_COLORS[slice.currency]}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const slice = payload[0].payload as AllocationSlice;

                return (
                  <div className="bg-white border border-[#EEEEF4] rounded-lg shadow-lg px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: ALLOCATION_COLORS[slice.currency],
                        }}
                      />
                      <span className="text-(--color-text-caption)">
                        {slice.currency}
                      </span>
                      <span className="font-semibold text-(--color-text-body) ml-auto">
                        {slice.percent}%
                      </span>
                    </div>
                  </div>
                );
              }}
            />
          </PieChart>
        </div>

        {/* Legend — always present for 2+ series; the dependable identity channel */}
        <div className="flex flex-col gap-3">
          {allocationData.map((slice) => (
            <div key={slice.currency} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: ALLOCATION_COLORS[slice.currency] }}
              />
              <span className="body-sm text-(--color-text-body)">
                {slice.currency} ({slice.percent}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardCurrencyAllocation;
