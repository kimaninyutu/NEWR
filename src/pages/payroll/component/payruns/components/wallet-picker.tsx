import { ReadError } from "@/components/shared/read-error";
import { useActiveWallets } from "../use-active-wallets";
import { WalletOptionList } from "./wallet-option-list";

interface WalletPickerProps {
  selectedId: string;
  onSelect: (walletId: string) => void;
}

/** The business's active wallets to fund payroll from, with read and empty states. */
export const WalletPicker = ({ selectedId, onSelect }: WalletPickerProps) => {
  const { wallets, error, reload } = useActiveWallets();
  if (error) return <ReadError error={error} onRetry={reload} />;
  if (wallets?.length === 0)
    return (
      <p className="body-sm text-[#514A68]">
        You have no active wallet yet. Create one from Accounts to fund payroll.
      </p>
    );
  return (
    <WalletOptionList wallets={wallets ?? []} selectedId={selectedId} onSelect={onSelect} />
  );
};
