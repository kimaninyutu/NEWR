import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { WalletPicker } from "../components/wallet-picker";
import { ModalShell } from "../../../common/modal-shell";

interface ChangeWalletModalProps {
  selectedWalletId: string;
  /** Saves the choice; the modal closes once it resolves. */
  onConfirm: (walletId: string) => Promise<unknown>;
}

/** Modal version of the Payment Wallet step, used by "Change Wallet". */
export const ChangeWalletModal = ({
  selectedWalletId,
  onConfirm,
}: ChangeWalletModalProps) => {
  const { closeModal } = useModal();
  const [walletId, setWalletId] = useState(selectedWalletId);
  const saving = useGuardedMutation();

  return (
    <ModalShell title="Select Wallet" className="max-w-[402px]">
      <p className="mb-4 body-xs text-[#514A68]">
        Select the wallet you&rsquo;d like to use for processing this payrun
      </p>
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        <WalletPicker selectedId={walletId} onSelect={setWalletId} />
      </div>
      {saving.error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {saving.error}
        </p>
      )}
      <Button size="SMALL"
        className="mt-5 w-full"
        disabled={!walletId || walletId === selectedWalletId || saving.busy}
        onClick={() => saving.run(() => onConfirm(walletId), closeModal)}>
        Confirm
      </Button>
    </ModalShell>
  );
};
