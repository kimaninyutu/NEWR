import { ActionFooter } from "../../common/action-footer";
import { WalletOptionList } from "../payruns/components/wallet-option-list";
import { payrunWallets } from "../payruns/data";
import { StepCard, StepLayout } from "./step-layout";

interface WalletStepProps {
  selectedWalletId: string;
  onSelect: (walletId: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const WalletStep = ({ selectedWalletId, onSelect, onBack, onContinue }: WalletStepProps) => (
  <StepLayout
    title="Choose a payroll wallet"
    description="Select the wallet you want to use to fund payroll payments."
    footer={<ActionFooter onBack={onBack} onPrimary={onContinue} />}>
    <StepCard>
      <h2 className="mb-6 body-md-medium text-[#1D1A27]">Choose your payment wallet</h2>
      <WalletOptionList
        wallets={payrunWallets}
        selectedId={selectedWalletId}
        onSelect={onSelect}
      />
    </StepCard>
  </StepLayout>
);
