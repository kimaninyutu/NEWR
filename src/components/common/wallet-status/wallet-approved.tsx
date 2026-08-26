import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import { useModal } from "@/utils/hooks/useModal";
import { useNavigate } from "react-router";
import { CloseIcon } from "@/components/shared/icons";

interface WalletApprovedProps {
  currency: string;
  balance?: number;
  message?: string;
  title?: string;
  walletId?: string;
}

const WalletApproved = ({
  currency,
  balance = 0,
  title = "Wallet Created",
  message = "Your wallet has been created successfully. Activation is in progress and will be completed shortly.",
  walletId,
}: WalletApprovedProps) => {
  const navigate = useNavigate();
  const { closeModal } = useModal();
  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">{title}</h2>
        <button
          onClick={closeModal}
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>
      <div className="px-6 pb-6 flex flex-col gap-5">
        {/* Checkmark */}
        <div className="flex justify-center my-8">
          <div className="relative flex items-center justify-center w-50 h-50">
            <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
            <div className="absolute w-40 h-40 rounded-full shadow-lg opacity-80"></div>
            <div className="absolute w-30 h-30 rounded-full shadow-lg"></div>

            <div className="relative w-20 h-20 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
        </div>

        <p className="body-sm text-(--color-text-body) text-start -mt-1">
          {message}
        </p>

        {/* Wallet preview card */}
        <div className="border border-[#EEEEF4] rounded-lg px-4 py-3 gap-3 my-4">
          <div className="flex items-center gap-1">
            <span className="inline-flex">
              <CurrencyIcon currency={currency} />
            </span>
            <p className="body-md font-semibold text-(--color-text-body)">
              {CURRENCY_NAMES[currency] ?? currency}
            </p>
          </div>
          <p className="body-sm text-(--color-text-caption) mt-1">
            <span className="text-(--color-text-caption)">
              Available Balance:{" "}
            </span>

            <FormatCurrency
              amount={balance}
              code={currency}
              className="text-(--color-text-active) body-sm-semibold"
            />
          </p>
        </div>

        {/* Footer buttons */}
        <div className="flex gap-3 pt-1">
          <Button
            color="WHITE"
            className="flex-1 border border-[#EEEEF4] text-(--color-text-body)"
            onClick={() => {
              closeModal();
              navigate(walletId ? `/wallet/${walletId}` : "/accounts");
            }}>
            View Details
          </Button>
          <Button className="flex-1" onClick={closeModal}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WalletApproved;
