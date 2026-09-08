import SuccessModal from "@/components/shared/success-modal";
import { useModal } from "@/utils/hooks/useModal";

interface PayrunStatusModalProps {
  title: string;
  message: string;
  buttonText?: string;
  onDone?: () => void;
}

export const PayrunStatusModal = ({
  title,
  message,
  buttonText = "Done",
  onDone,
}: PayrunStatusModalProps) => {
  const { closeModal } = useModal();

  return (
    <div className="w-[calc(100vw-32px)] max-w-[360px] rounded-sm bg-white">
      <SuccessModal
        isOpen
        title={title}
        message={message}
        buttonText={buttonText}
        onClose={() => {
          onDone?.();
          closeModal();
        }}
      />
    </div>
  );
};
