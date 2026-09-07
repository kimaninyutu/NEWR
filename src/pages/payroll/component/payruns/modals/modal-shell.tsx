import { cn } from "@/utils/utils";
import type { ReactNode } from "react";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";

interface ModalShellProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export const ModalShell = ({ title, children, className }: ModalShellProps) => {
  const { closeModal } = useModal();

  return (
    <section
      className={cn(
        "w-[calc(100vw-32px)] max-w-[344px] rounded-sm bg-white px-4 py-3 shadow-xl",
        className,
      )}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="body-xs-semibold text-[#1D1A27]">{title}</h2>
        <button type="button" aria-label="Close" onClick={closeModal}>
          <CloseIcon />
        </button>
      </div>
      {children}
    </section>
  );
};
