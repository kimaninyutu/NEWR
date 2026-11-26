import type { ReactNode } from "react";

export interface LegendItem {
  label: string;
  color: string;
}

interface ChartCardProps {
  title: string;
  currency: string;
  legend: LegendItem[];
  children: ReactNode;
}

/** Card frame for a time-series report chart: title, currency and legend. */
export const ChartCard = ({ title, currency, legend, children }: ChartCardProps) => (
  <article className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
      <h2 className="body-md-semibold text-[#1D1A27]">{title}</h2>
      <span className="body-xs text-[#1D1A27]">({currency})</span>
    </div>

    <div className="mt-3 flex gap-5">
      {legend.map((item) => (
        <span key={item.label} className="flex items-center gap-2 text-[11px] text-[#363146]">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
    </div>

    <div className="mt-4 h-[210px]">{children}</div>
  </article>
);
