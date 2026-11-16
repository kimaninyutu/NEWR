import {
  createContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";

interface ModalOptions {
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
}

interface ModalContextValue {
  isOpen: boolean;
  openModal: (content: ReactNode, options?: ModalOptions) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<ReactNode>(null);
  const [options, setOptions] = useState<ModalOptions>({});
  // Rendered outside the dashboard's content, so it hides itself while No
  // Connection is up. Hidden, not unmounted, so the modal keeps its state.
  const isOffline = useSelector((state: RootState) => state.network.isOffline);

  const closeModal = useCallback(() => {
    setContent(null);
  }, []);

  const openModal = useCallback((node: ReactNode, opts: ModalOptions = {}) => {
    setOptions(opts);
    setContent(node);
  }, []);

  useEffect(() => {
    if (!content || isOffline) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && options.closeOnEscape !== false) {
        closeModal();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [content, options, closeModal, isOffline]);

  return (
    <ModalContext.Provider value={{ isOpen: content !== null, openModal, closeModal }}>
      {children}

      {content && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 ${isOffline ? "hidden" : ""}`}
          onClick={() => {
            if (options.closeOnBackdropClick !== false) closeModal();
          }}
        >
          <div onClick={(e) => e.stopPropagation()}>{content}</div>
        </div>
      )}
    </ModalContext.Provider>
  );
};

export default ModalContext;
