import { useBusinessRead } from "@/api/hooks/use-business-read";
import { businessApi } from "@/api/services/business-api.service";
import { ReadError } from "@/components/shared/read-error";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import { ActionFooter } from "../../common/action-footer";
import { WalletOptionList } from "../payruns/components/wallet-option-list";
import type { WalletOption } from "../payruns/data";
import { StepCard, StepLayout } from "./step-layout";

interface WalletStepProps {
  selectedWalletId: string;
  onSelect: (walletId: string) => void;
  onBack: () => void;
  onContinue: () => void;
  busy: boolean;
  error?: string;
}

// Payroll can only be funded from an active wallet (else the API answers 422).
const toWalletOption = (wallet: WalletData): WalletOption => ({
  id: wallet.account_id,
  name: CURRENCY_NAMES[wallet.currency] ?? wallet.currency,
  currency: wallet.currency,
  balance: wallet.balance,
  status: "Active",
});

export const WalletStep = ({
  selectedWalletId,
  onSelect,
  onBack,
  onContinue,
  busy,
  error,
}: WalletStepProps) => {
  const wallets = useBusinessRead<WalletData[]>(businessApi.read, "wallets");
  const options =
    wallets.data
      ?.filter((wallet) => wallet.status === "active")
      .map(toWalletOption) ?? [];

  return (
    <StepLayout
      title="Choose a payroll wallet"
      description="Select the wallet you want to use to fund payroll payments."
      footer={
        <ActionFooter
          onBack={onBack}
          onPrimary={onContinue}
          primaryDisabled={busy || !selectedWalletId}
          error={error}
        />
      }>
      <StepCard>
        <h2 className="mb-6 body-md-medium text-[#1D1A27]">Choose your payment wallet</h2>
        {wallets.error ? (
          <ReadError error={wallets.error} onRetry={wallets.reload} />
        ) : wallets.data && options.length === 0 ? (
          <p className="body-sm text-[#514A68]">
            You have no active wallet yet. Create one from Accounts to fund payroll.
          </p>
        ) : (
          <WalletOptionList
            wallets={options}
            selectedId={selectedWalletId}
            onSelect={onSelect}
          />
        )}
      </StepCard>
    </StepLayout>
  );
};
