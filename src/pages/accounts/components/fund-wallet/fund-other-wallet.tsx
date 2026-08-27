import Button from "@/components/shared/form/button";
import { CloseIcon, CopyIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import type { WalletData } from "@/utils/lib/types/wallet.types";

const FundOtherWallet = ({ data }: { data: WalletData }) => {
  const { closeModal } = useModal();
  const { showSuccess } = useToast();
  const hasBankDetails = Boolean(data.account_number && data.bank_name);

  const handleCopyAccountNumber = async () => {
    if (!data.account_number) return;
    await navigator.clipboard.writeText(data.account_number);
    showSuccess("Account number copied.");
  };

  if (!hasBankDetails) {
    return (
      <div className="bg-white rounded w-[380px] p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="h6 text-(--color-text-heading)">
            Fund {data.currency} Wallet
          </h2>
          <button
            type="button"
            onClick={closeModal}
            className="p-1 -mr-1 mt-0.5 cursor-pointer">
            <CloseIcon />
          </button>
        </div>

        <p className="body-xs text-(--color-text-caption) mt-6">
          Bank transfer details are not available for this wallet yet. Please
          try again later or contact support.
        </p>

        <Button className="w-full mt-6" onClick={closeModal}>
          Okay
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">Fund Wallet</h2>
        <button
          type="button"
          onClick={closeModal}
          className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Deposit with Bank Transfer
      </p>

      <p className="body-xs text-(--color-text-body) mb-4">
        Send a bank transfer from your bank to the account details provided
        below:
      </p>

      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="flex items-center gap-2 font-medium text-(--color-text-heading)">
            {data.account_number}
            <button
              type="button"
              onClick={handleCopyAccountNumber}
              aria-label="Copy account number"
              className="cursor-pointer text-(--color-text-caption)">
              <CopyIcon />
            </button>
          </p>
          <p className="text-xs text-(--color-text-heading) mt-0.5">
            Account Number
          </p>
        </div>
        <div className="text-right">
          <p className="font-medium text-(--color-text-heading)">
            {data.account_name ?? "—"}
          </p>
          <p className="text-xs text-(--color-text-heading) mt-0.5">
            Account Name
          </p>
        </div>
      </div>

      <div className="mb-6">
        <p className="font-medium text-(--color-text-heading)">
          {data.bank_name}
        </p>
        <p className="text-xs text-(--color-text-heading) mt-0.5">Bank</p>
      </div>

      <div className="border border-(--color-error) rounded p-3 mb-6">
        <p className="body-xs text-(--color-text-error)">
          Please ensure you copy the account details correctly so the transfer
          reflects in your wallet.
        </p>
      </div>

      <Button className="w-full" onClick={closeModal}>
        Okay
      </Button>
    </div>
  );
};

export default FundOtherWallet;
