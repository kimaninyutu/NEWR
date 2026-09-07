import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "./modal-shell";

interface SaveScheduleModalProps {
  onConfirm?: () => void;
}

export const SaveScheduleModal = ({ onConfirm }: SaveScheduleModalProps) => {
  const { closeModal } = useModal();

  const confirm = () => {
    onConfirm?.();
    closeModal();
  };

  return (
    <ModalShell title="Save Pay Run Schedule" className="max-w-[300px] py-4">
      <div className="mx-auto my-6 grid h-14 w-14 place-items-center rounded-full border-2 border-[#FF4B4B] text-2xl text-[#FF4B4B] shadow-[0_0_0_7px_white,0_0_0_8px_#F8E6EC,0_0_0_14px_white,0_0_0_15px_#F8E6EC]">
        !
      </div>
      <p className="body-xs text-[#363146]">
        Some required details are missing from this pay run schedule, which may
        prevent processing. Do you want to save it anyway?
      </p>
      <div className="mt-4 flex gap-3">
        <Button
          color="WHITE"
          className="h-8 flex-1 px-2 py-1 body-xs"
          onClick={closeModal}>
          Cancel
        </Button>
        <Button className="h-8 flex-1 px-2 py-1 body-xs" onClick={confirm}>
          Save Schedule
        </Button>
      </div>
    </ModalShell>
  );
};
