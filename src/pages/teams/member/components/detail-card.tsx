import type { ReactNode } from "react";
import { PenIcon } from "@/components/shared/icons";
import { cn } from "@/utils/utils";

export const DetailCard = ({
  title,
  onEdit,
  children,
  className,
  divided,
}: {
  title: string;
  onEdit?: () => void;
  children: ReactNode;
  className?: string;
  /** Draws the short centred rule the design puts between stacked sections. */
  divided?: boolean;
}) => (
  <section className={cn("relative px-6 py-7", className)}>
    <div className="mb-7 flex items-center justify-between">
      <h3 className="text-base font-semibold text-[#1D1A27]">{title}</h3>
      {onEdit && (
        <button
          type="button"
          aria-label={`Edit ${title}`}
          onClick={onEdit}
          className="text-[#514A68] transition-opacity hover:opacity-80 cursor-pointer"
        >
          <PenIcon />
        </button>
      )}
    </div>
    {children}
    {divided && (
      <span className="absolute bottom-0 left-1/2 h-px w-[70%] -translate-x-1/2 bg-[#EEEEF4]" />
    )}
  </section>
);

export const DetailField = ({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) => {
  const empty = value === undefined || value === null || value === "";
  return (
    <div className="min-w-0">
      <p className="text-sm text-[#514A68]">{label}</p>
      {/* One line in aligned columns from md up (cut off with an ellipsis,
          full value on hover); smaller screens wrap long values instead. */}
      <p
        className="mt-1.5 text-base font-medium text-[#1D1A27] wrap-anywhere md:truncate"
        title={
          typeof value === "string" || typeof value === "number"
            ? String(value)
            : undefined
        }
      >
        {empty ? "Nil" : value}
      </p>
    </div>
  );
};

export const DetailGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 md:grid-cols-3">
    {children}
  </div>
);
