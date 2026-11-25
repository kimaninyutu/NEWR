import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { cn } from "@/utils/utils";
import type { RootState } from "@/utils/lib/store/store";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  overlayClassName?: string;
  closeOnOutsideClick?: boolean;
}

const Modal = ({
  isOpen,
  onClose,
  children,
  className = "",
  overlayClassName = "",
  closeOnOutsideClick = true,
}: ModalProps) => {
  const isOffline = useSelector((state: RootState) => state.network.isOffline);
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Portaled outside the dashboard's content, so it must hide itself while No
  // Connection is up. Hidden, not unmounted, so it keeps its state.
  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4",
        overlayClassName,
        isOffline && "hidden",
      )}>
      <div
        className="fixed inset-0"
        onClick={closeOnOutsideClick ? onClose : undefined}
      />
      <div
        className={cn(
          "relative bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200",
          className
        )}
      >
        {children}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
