import { useState } from "react";
import { payRunSteps, payrunWallets } from "./data";
import { EarningsStep } from "./steps/earnings/earnings-step";
import { PaymentWalletStep } from "./steps/payment-wallet/payment-wallet-step";
import { PayRunStepper } from "./components/payrun-stepper";
import { PayrunSuccess } from "./success/payrun-success";
import { ReviewStep } from "./steps/review/review-step";

interface PayRunEditorProps {
  onBack: () => void;
  onProcessed?: () => void;
  onPayslipSent?: () => void;
}

export const PayRunEditor = ({
  onBack,
  onProcessed,
  onPayslipSent,
}: PayRunEditorProps) => {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedWalletId, setSelectedWalletId] = useState(payrunWallets[0].id);
  const [processed, setProcessed] = useState(false);

  const selectedWallet =
    payrunWallets.find((wallet) => wallet.id === selectedWalletId) ??
    payrunWallets[0];

  const goBack = () => {
    if (activeStep === 1) return onBack();
    setActiveStep((step) => step - 1);
  };

  if (processed)
    return <PayrunSuccess onClose={onBack} onPayslipSent={onPayslipSent} />;

  return (
    <section className="py-7">
      <PayRunStepper
        steps={payRunSteps}
        activeStep={activeStep}
        onBack={goBack}
      />

      {activeStep === 1 && (
        <EarningsStep
          onContinue={() => setActiveStep(2)}
          onSaved={onBack}
        />
      )}
      {activeStep === 2 && (
        <PaymentWalletStep
          selectedWalletId={selectedWalletId}
          onSelectWallet={setSelectedWalletId}
          onContinue={() => setActiveStep(3)}
        />
      )}
      {activeStep === 3 && (
        <ReviewStep
          wallet={selectedWallet}
          onSaved={onBack}
          onProcessed={() => {
            setProcessed(true);
            onProcessed?.();
          }}
        />
      )}
    </section>
  );
};
