import Button from "@/components/shared/form/button";
import { payrunBreakdown, payrunWallets } from "../../data";
import { PayrunBreakdownCard } from "./payrun-breakdown-card";
import { WalletOptionList } from "./wallet-option-list";

interface PaymentWalletStepProps {
  selectedWalletId: string;
  onSelectWallet: (id: string) => void;
  onContinue: () => void;
}

export const PaymentWalletStep = ({
  selectedWalletId,
  onSelectWallet,
  onContinue,
}: PaymentWalletStepProps) => (
  <section className="mt-7 grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
      <h2 className="body-sm-semibold text-[#1D1A27]">Select Wallet</h2>
      <p className="mt-1 body-xs text-[#514A68]">
        Select the wallet you&rsquo;d like to use for processing this payrun
      </p>
      <div className="mt-4">
        <WalletOptionList
          wallets={payrunWallets}
          selectedId={selectedWalletId}
          onSelect={onSelectWallet}
        />
      </div>
      <Button className="mt-5 w-full" onClick={onContinue}>
        Continue
      </Button>
    </article>
    <PayrunBreakdownCard breakdown={payrunBreakdown} />
  </section>
);
