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
}) => (
  // Starts at about a third of the row; a long value widens its field and
  // pushes the next one down instead of wrapping.
  <div className="max-w-full min-w-[200px] flex-[1_1_auto] sm:basis-[calc(33.333%-1rem)]">
    <p className="text-sm text-[#514A68]">{label}</p>
    <p className="mt-1.5 text-base font-medium text-[#1D1A27] wrap-break-word">
      {value === undefined || value === null || value === "" ? "Nil" : value}
    </p>
  </div>
);

export const DetailGrid = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-x-6 gap-y-5">{children}</div>
);
