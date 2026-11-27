import { useState } from "react";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { payrunWallets } from "../data";
import { WalletOptionList } from "../components/wallet-option-list";
import { ModalShell } from "../../../common/modal-shell";

interface ChangeWalletModalProps {
  selectedWalletId: string;
  onConfirm: (walletId: string) => void;
}

/** Modal version of the Payment Wallet step, used by "Change Wallet". */
export const ChangeWalletModal = ({
  selectedWalletId,
  onConfirm,
}: ChangeWalletModalProps) => {
  const { closeModal } = useModal();
  const [walletId, setWalletId] = useState(selectedWalletId);

  return (
    <ModalShell title="Select Wallet" className="max-w-[402px]">
      <p className="mb-4 body-xs text-[#514A68]">
        Select the wallet you&rsquo;d like to use for processing this payrun
      </p>
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        <WalletOptionList
          wallets={payrunWallets}
          selectedId={walletId}
          onSelect={setWalletId}
        />
      </div>
      <Button size="SMALL"
        className="mt-5 w-full"
        onClick={() => {
          onConfirm(walletId);
          closeModal();
        }}>
        Confirm
      </Button>
    </ModalShell>
  );
};
