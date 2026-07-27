import { useState } from "react";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface FundWalletModalProps {
  currency: string;
  onContinue: (method: "interac") => void;
  onClose: () => void;
}

type FundingMethod = "interac";

const FundingMethodOption = ({
  icon,
  label,
  selected,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={`w-full flex items-center justify-between px-4 py-4 rounded border transition-colors cursor-pointer ${
      selected
        ? "border-(--color-focus) bg-[#F7F7F9]"
        : "border-[#EEEEF4] hover:bg-[#F7F7F9]"
    }`}>
    <span className="flex items-center gap-2.5">
      {icon}
      <span className="body-sm font-medium text-(--color-text-body)">
        {label}
      </span>
    </span>
    <span
      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
        selected ? "bg-[#3C329D]" : "bg-[#DFDFEA]"
      }`}>
      {selected && <span className="w-2 h-2 rounded-full bg-[#FFFF]" />}
    </span>
  </button>
);

const FundWalletModal = ({
  currency,
  onContinue,
  onClose,
}: FundWalletModalProps) => {
  const [method, setMethod] = useState<FundingMethod>("interac");

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">
          Fund {currency} Wallet
        </h2>
        <button onClick={onClose} className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Securely add funds to your {currency} balance.
      </p>

      <div className="flex items-center justify-center w-[166px] h-[199px] mx-auto my-6">
      <img src="/assets/wallet-icon.svg" alt="Wallet Icon" className="w-full"/>
      </div>

      <label className="block body-md font-normal text-(--color-text-body) my-6">
        Select a funding method
      </label>
      <div className="flex flex-col gap-3 mb-5">
        <FundingMethodOption
          icon={
            <svg
              width="19"
              height="17"
              viewBox="0 0 19 17"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M5.41683 4.16927H7.7085M5.41683 7.5026H7.7085M5.41683 10.8359H7.7085M10.6252 4.16927H12.9168M10.6252 7.5026H12.9168M10.6252 10.8359H12.9168M15.8335 15.8359V3.5026C15.8335 2.56918 15.8335 2.10247 15.6518 1.74595C15.4921 1.43235 15.2371 1.17738 14.9235 1.01759C14.567 0.835938 14.1003 0.835938 13.1668 0.835938H5.16683C4.23341 0.835938 3.7667 0.835938 3.41018 1.01759C3.09658 1.17738 2.84161 1.43235 2.68182 1.74595C2.50016 2.10247 2.50016 2.56918 2.50016 3.5026V15.8359M17.5002 15.8359H0.833496"
                stroke="#514A68"
                stroke-width="1.66667"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          }
          label="Interac e-transfer"
          selected={method === "interac"}
          onSelect={() => setMethod("interac")}
        />
      </div>

      <div className="flex gap-3 pt-8">
        <Button color="WHITE" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={() => onContinue(method)}>
          Continue
        </Button>
      </div>
    </div>
  );
};

export default FundWalletModal;
