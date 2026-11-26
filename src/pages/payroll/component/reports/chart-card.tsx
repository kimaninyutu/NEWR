import type { ReactNode } from "react";
import { cn } from "@/utils/utils";
import { ShimmerBar } from "../../common/shimmer";

export interface LegendItem {
  label: string;
  color: string;
}

interface ChartCardProps {
  title: string;
  /** Undefined while loading, or for a year with no payroll. */
  currency: string | undefined;
  loading: boolean;
  legend: LegendItem[];
  children: ReactNode;
}

/**
 * Card frame for a time-series report chart: title, currency and legend. The
 * chart is always drawn; while loading it is empty and pulses.
 */
export const ChartCard = ({ title, currency, loading, legend, children }: ChartCardProps) => (
  <article className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <h2 className="body-md-semibold text-[#1D1A27]">{title}</h2>
      {loading ? (
        <ShimmerBar className="h-3 w-10" />
      ) : (
        currency && <span className="body-xs text-[#1D1A27]">({currency})</span>
      )}
    </div>

    <div className="mt-3 flex gap-5">
      {legend.map((item) => (
        <span key={item.label} className="flex items-center gap-2 text-[11px] text-[#363146]">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
    </div>

    <div className={cn("mt-4 h-[210px]", loading && "animate-pulse")}>{children}</div>
  </article>
);
