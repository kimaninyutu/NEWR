import {
  createContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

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

  const closeModal = useCallback(() => {
    setContent(null);
  }, []);

  const openModal = useCallback((node: ReactNode, opts: ModalOptions = {}) => {
    setOptions(opts);
    setContent(node);
  }, []);

  useEffect(() => {
    if (!content) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && options.closeOnEscape !== false) {
        closeModal();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [content, options, closeModal]);

  return (
    <ModalContext.Provider value={{ isOpen: content !== null, openModal, closeModal }}>
      {children}

      {content && (
        <div
          className="fixed w- inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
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
