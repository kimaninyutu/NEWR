import type { ReactNode } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "../../../common/modal-shell";

interface ConfirmActionModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** More about what confirming does, below the message. */
  children?: ReactNode;
  /** Keeps confirm off, e.g. until what it acts on has loaded. */
  confirmDisabled?: boolean;
  /** May return the API call; its failure is shown here and the dialog stays open. */
  onConfirm: () => unknown;
}

/**
 * Shared "are you sure?" dialog for the destructive pay-run actions
 * (cancel run, skip run, skip employee, delete schedule).
 * `onConfirm` is expected to open the follow-up success modal, so this
 * component never calls `closeModal` on confirm (openModal replaces content).
 */
export const ConfirmActionModal = ({
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  children,
  confirmDisabled = false,
  onConfirm,
}: ConfirmActionModalProps) => {
  const { closeModal } = useModal();
  const confirming = useGuardedMutation();

  return (
    <ModalShell title={title} className="w-[373px]">
      <div className="my-8 flex justify-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <div className="absolute h-full w-full rounded-full shadow-lg opacity-40" />
          <div className="absolute h-28 w-28 rounded-full shadow-lg opacity-70" />
          <div className="absolute h-20 w-20 rounded-full shadow" />
          <div className="relative z-10 flex h-16 w-16 items-center justify-center">
            <svg
              width="48"
              height="48"
              viewBox="0 0 55 55"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M27.4049 18.2689V27.4039M27.4049 36.5389H27.4277M50.2424 27.4039C50.2424 40.0167 40.0177 50.2414 27.4049 50.2414C14.7921 50.2414 4.56738 40.0167 4.56738 27.4039C4.56738 14.7911 14.7921 4.56641 27.4049 4.56641C40.0177 4.56641 50.2424 14.7911 50.2424 27.4039Z"
                stroke="#F04C4C"
                strokeWidth="4.5675"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <p className="body-sm text-[#363146] my-8">{message}</p>
      {children}

      {confirming.error && (
        <p role="alert" className="body-sm text-(--color-text-error)">
          {confirming.error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button size="SMALL" color="WHITE"  onClick={closeModal} className="flex-1">
          {cancelLabel}
        </Button>
        <Button size="SMALL"
          className="flex-1"
          disabled={confirmDisabled || confirming.busy}
          onClick={() => confirming.run(async () => onConfirm(), () => {})}>
          {confirmLabel}
        </Button>
      </div>
    </ModalShell>
  );
};
