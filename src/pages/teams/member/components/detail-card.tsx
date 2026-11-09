import type { ReactNode } from "react";
import { PenIcon } from "@/components/shared/icons";
import { cn } from "@/utils/utils";

export const DetailCard = ({
  title,
  onEdit,
  children,
  className,
}: {
  title: string;
  onEdit?: () => void;
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn("bg-white border border-[#EBEBEF] rounded p-6", className)}>
    <div className="flex items-center justify-between mb-5">
      <h3 className="text-sm font-semibold text-[#1D1A27]">{title}</h3>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="text-[#3C329D] hover:opacity-80 transition-opacity cursor-pointer">
          <PenIcon />
        </button>
      )}
    </div>
    {children}
  </div>
);

export const DetailField = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div className="min-w-0">
    <p className="text-xs text-[#8B83A4]">{label}</p>
    <p className="text-sm font-medium text-[#1D1A27] mt-1 wrap-anywhere">{value || "Nil"}</p>
  </div>
);

export const DetailGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
    {children}
  </div>
);
