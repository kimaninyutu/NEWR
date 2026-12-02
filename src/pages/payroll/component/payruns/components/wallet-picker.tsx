import { ReadError } from "@/components/shared/read-error";
import { RollaLoader } from "@/components/shared/rolla-loader";
import { useActiveWallets } from "../use-active-wallets";
import { WalletOptionList } from "./wallet-option-list";

interface WalletPickerProps {
  selectedId: string;
  onSelect: (walletId: string) => void;
}

/** The business's active wallets to fund payroll from, with loading, read and empty states. */
export const WalletPicker = ({ selectedId, onSelect }: WalletPickerProps) => {
  const { wallets, error, reload } = useActiveWallets();
  if (error) return <ReadError error={error} onRetry={reload} />;
  if (!wallets)
    return (
      <div role="status" aria-label="Loading wallets" className="grid place-items-center py-8">
        <RollaLoader size={40} />
      </div>
    );
  if (wallets.length === 0)
    return (
      <p className="body-sm text-[#514A68]">
        You have no active wallet yet. Create one from Accounts to fund payroll.
      </p>
    );
  return <WalletOptionList wallets={wallets} selectedId={selectedId} onSelect={onSelect} />;
};
