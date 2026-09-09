import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "../../../common/modal-shell";

interface SaveScheduleModalProps {
  onConfirm?: () => void;
}

export const SaveScheduleModal = ({ onConfirm }: SaveScheduleModalProps) => {
  const { closeModal } = useModal();

  const confirm = () => {
    if (onConfirm) onConfirm();
    else closeModal();
  };

  return (
    <ModalShell
      title="Save Pay Run Schedule"
      className="max-w-[374px] h-fit  flex flex-col justify-between py-4">
      <div className="flex justify-center my-6">
        <div className="relative flex items-center justify-center w-40 h-40">
          <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
          <div className="absolute w-30 h-30 rounded-full shadow-lg opacity-80"></div>
          <div className="absolute w-20 h-20 rounded-full shadow-lg"></div>

          <div className="relative w-20 h-20  rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              width="55"
              height="55"
              viewBox="0 0 55 55"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M27.4049 18.2689V27.4039M27.4049 36.5389H27.4277M50.2424 27.4039C50.2424 40.0167 40.0177 50.2414 27.4049 50.2414C14.7921 50.2414 4.56738 40.0167 4.56738 27.4039C4.56738 14.7911 14.7921 4.56641 27.4049 4.56641C40.0177 4.56641 50.2424 14.7911 50.2424 27.4039Z"
                stroke="#F04C4C"
                stroke-width="4.5675"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <p className="body-sm my-2 text-[#363146]">
        Some required details are missing from this pay run schedule, which may
        prevent processing. Do you want to save it anyway?
      </p>
      <div className="mt-4 flex gap-3">
        <Button color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button onClick={confirm}>Save Schedule</Button>
      </div>
    </ModalShell>
  );
};
