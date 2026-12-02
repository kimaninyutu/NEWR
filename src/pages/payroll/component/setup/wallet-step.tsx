import { ActionFooter } from "../../common/action-footer";
import { WalletPicker } from "../payruns/components/wallet-picker";
import { StepCard, StepLayout } from "./step-layout";

interface WalletStepProps {
  selectedWalletId: string;
  onSelect: (walletId: string) => void;
  onBack: () => void;
  onContinue: () => void;
  busy: boolean;
  error?: string;
}

export const WalletStep = ({
  selectedWalletId,
  onSelect,
  onBack,
  onContinue,
  busy,
  error,
}: WalletStepProps) => (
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
      <WalletPicker selectedId={selectedWalletId} onSelect={onSelect} />
    </StepCard>
  </StepLayout>
);
