import { SpinnerIcon } from "@/components/shared/icons";

interface ProcessingModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
}

const ProcessingModal = ({
  isOpen,
  title = "Processing Transaction",
  message = "Please wait while we process your transaction.",
}: ProcessingModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[320px] rounded-[4px] bg-white p-8 shadow-xl flex flex-col items-center text-center">
        <h2 className="body-md font-semibold text-(--color-text-heading)">{title}</h2>
        <SpinnerIcon className="h-10 w-10 text-(--color-focus) my-6" />
        <p className="body-sm text-(--color-text-caption)">{message}</p>
      </div>
    </div>
  );
};

export default ProcessingModal;
