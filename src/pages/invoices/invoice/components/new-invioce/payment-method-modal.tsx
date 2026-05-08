/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import {
  CloseIcon,
  WalletIcon,
  BankIcon,
  CryptoIcon,
  CardIcon,
} from "@/components/shared/icons";

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (method: string) => void;
  selectedMethod: string | null;
}

export const paymentOptions = [
  {
    id: "rolla_wallet",
    title: "Rolla Wallet",
    description: "Instant transfer, no fees",
    icon: <WalletIcon />,
  },
  {
    id: "bank_transfer",
    title: "Bank Transfer",
    description: "Instant transfer, $0.10 fee",
    icon: <BankIcon />,
  },
  {
    id: "crypto_usdc",
    title: "Crypto (USDC)",
    description: "Instant settlement",
    icon: <CryptoIcon />,
  },
  {
    id: "bank_card",
    title: "Bank Card",
    description: "2.9% + $0.30 fee",
    icon: <CardIcon />,
  },
];

const PaymentMethodModal = ({
  isOpen,
  onClose,
  onSelect,
  selectedMethod: initialMethod,
}: PaymentMethodModalProps) => {
  const [selectedMethod, setSelectedMethod] = useState(
    initialMethod || "bank_transfer",
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="bg-white rounded-lg w-[440px] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1D1A27]">
              Payment Method
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Choose how Dunder Mifflin can pay
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mt-1 -mr-1"
          >
            <CloseIcon color="currentColor" />
          </button>
        </div>

        <div className="space-y-3 mt-6">
          {paymentOptions.map((option) => {
            const isSelected = selectedMethod === option.id;
            return (
              <div
                key={option.id}
                onClick={() => setSelectedMethod(option.id)}
                className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                  isSelected
                    ? "border-[#3C329D] bg-[#F7F8FF]"
                    : "border-[#E5E7EB] hover:border-[#3C329D] bg-white"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`text-[#8B83A4] ${isSelected ? "text-[#3C329D]" : ""}`}
                  >
                    {option.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1D1A27]">
                      {option.title}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {option.description}
                    </p>
                  </div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    isSelected ? "border-[#3C329D]" : "border-[#E5E7EB]"
                  }`}
                >
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-[#3C329D]" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            onSelect(selectedMethod);
            onClose();
          }}
          className="w-full mt-6 py-2.5 rounded-lg text-white font-semibold text-sm bg-[#3C329D] hover:bg-[#342a8d] transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default PaymentMethodModal;
