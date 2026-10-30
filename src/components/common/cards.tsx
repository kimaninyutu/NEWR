import { cn } from "@/utils/utils";
import React from "react";

export interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  bottomText?: string;
  bottomTextType?: "positive" | "negative" | "neutral" | undefined;
  icon?: React.ReactNode;
  width?:string
}

export const StatsCardSkeleton = () => (
  <div className="min-w-[260px] h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex flex-col space-y-4">
    <div className="flex items-center gap-2">
      <div className="w-5 h-5 rounded bg-[#EEEEF4] animate-pulse" />
      <div className="h-4 w-28 rounded bg-[#EEEEF4] animate-pulse" />
    </div>
    <div className="flex flex-col gap-2">
      <div className="h-7 w-36 rounded bg-[#EEEEF4] animate-pulse" />
      <div className="h-3 w-20 rounded bg-[#EEEEF4] animate-pulse" />
    </div>
  </div>
);

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  bottomText,
  bottomTextType = "neutral",
  icon,
  width = "md:min-w-[260px] ",
}) => {
  return (
    <div
      className={`w-full min-w-[167px] h-[172px] ${width} md:h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start flex-col space-y-4`}>
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-[#363146] font-medium text-sm md:text-base">
          {title}
        </h3>
      </div>

      <div>
        <div className="flex flex-col gap-1">
          <h2 className="text-base text-wrap md:text-[24px] font-semibold text-(--color-text-active)">
            {value}
          </h2>
          {subtitle && <p className="text-sm text-[#514A68]">{subtitle}</p>}
        </div>

        {bottomText && (
          <p
            className={cn("text-xs font-medium mt-2", {
              "text-[#078900]": bottomTextType === "positive",
              "text-[#F04C4C]": bottomTextType === "negative",
              "text-[#8B83A4]": bottomTextType === "neutral",
            })}>
            {bottomText}
          </p>
        )}
      </div>
    </div>
  );
};
