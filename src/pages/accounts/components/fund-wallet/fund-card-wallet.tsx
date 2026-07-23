/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from "@/components/shared/form/button";
import { CloseIcon, CopyIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import { useState } from "react";

const FundCadWallet = ({ data }: { data: WalletData }) => {
  const { closeModal } = useModal();
  const { showSuccess, showError } = useToast();
  const [_, setCopied] = useState(false);

  const interac_email = data.interac_email ?? "";
  const copyInteracEmail = async () => {
    try {
      await navigator.clipboard.writeText(interac_email);
      setCopied(true);
      showSuccess("Interac email copied.");
      closeModal();
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">Fund Wallet</h2>
        <button
          onClick={closeModal}
          className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Deposit with Interac e-Transfer
      </p>

      {interac_email ? (
        <>
          <p className="text-(--color-text-body) body-md font-medium mt-6 mb-4">
            Send an Interac e-Transfer to the email below to fund your wallet.
          </p>
          <div className="flex items-center gap-5">
            <h3 className="text-(--color-text-heading) body-md-semibold">
              {interac_email}
            </h3>
            <span className="cursor-pointer" onClick={copyInteracEmail}>
              <CopyIcon />
            </span>
          </div>
        </>
      ) : (
        <p className="text-(--color-text-body) body-md font-medium mt-6 mb-4">
          You have not added an Interac email to fund your wallet.
        </p>
      )}
      <div className="my-6 border  border-(--color-text-error) p-1">
        <p className="text-(--color-text-error) body-md">
          Please note that transfers from any other email addresses will NOT be
          reflected in your account
        </p>
      </div>

      <p className="mb-[32px] text-(--color-text-body) body-sm">
        Already sent the payment? Please allow some time for it to appear in
        your account. If it’s not reflected after 2 hours, contact support.
      </p>

      <Button onClick={closeModal} className="w-full">
        Okay
      </Button>
    </div>
  );
};

export default FundCadWallet;
