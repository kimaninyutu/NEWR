import { useState } from "react";
import FormatCurrency from "@/components/shared/format-currency";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import { EyeIcon, EyeOffIcon } from "@/components/shared/icons";

interface WalletHeroProps {
  wallet: WalletData | null;
  isLoading?: boolean;
  onSwap?: () => void;
  onSendMoney?: () => void;
  onFundWallet?: () => void;
}

const WalletCardSkeleton = () => (
  <>
    <div className="w-full h-[190px] rounded-lg walletbg bg-cover bg-center flex flex-col items-start justify-start p-6 animate-pulse">
      <div className="w-full flex justify-end">
        <div className="w-16 h-9 rounded-[20px] bg-white/20" />
      </div>
      <div className="w-full flex flex-col justify-start mt-1">
        <div className="h-4 w-36 rounded bg-white/20" />
      </div>
      <div className="w-full flex items-center gap-3 justify-start mt-2">
        <div className="h-8 w-44 rounded bg-white/20" />
        <div className="w-6 h-6 rounded bg-white/20" />
      </div>
    </div>
    <div className="w-full flex mt-6 justify-between items-center gap-6 animate-pulse">
      <div className="w-1/3 h-[36px] rounded-sm bg-gray-200" />
      <div className="w-1/3 h-[36px] rounded-sm bg-gray-200" />
      <div className="w-1/3 h-[36px] rounded-sm bg-gray-200" />
    </div>
  </>
);

const WalletHero = ({
  wallet,
  isLoading,
  onSwap,
  onSendMoney,
  onFundWallet,
}: WalletHeroProps) => {
  const [balanceHidden, setBalanceHidden] = useState(false);

  if (isLoading || !wallet) return <WalletCardSkeleton />;

  return (
    <>
      <div className="w-full h-[190px] rounded-lg walletbg bg-cover bg-center flex flex-col items-start justify-start p-6">
        <div className="w-full flex justify-end">
          <div className="px-4 h-9 rounded-[20px] bg-[#ffffff33] flex justify-center items-center">
            <span className="text-white body-sm font-semibold">
              {wallet.currency}
            </span>
          </div>
        </div>

        <div className="w-full flex flex-col justify-start mt-auto">
          <span className="body-lg text-white">Available Balance</span>
        </div>

        <div className="w-full flex items-center gap-3 justify-start mt-1">
          <span className="h3 text-white tracking-wide">
            {balanceHidden ? (
              <span className="text-white text-3xl tracking-widest">
                ••••••
              </span>
            ) : (
              <FormatCurrency
                amount={parseFloat(wallet.ledger_balance)}
                code={wallet.currency}
              />
            )}
          </span>
          <button
            onClick={() => setBalanceHidden((h) => !h)}
            className="cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            aria-label={balanceHidden ? "Show balance" : "Hide balance"}
          >
            {balanceHidden ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>
      </div>

      <div className="w-full flex mt-6 justify-between items-center gap-6">
        {/* capabilities: null means this wallet can't move money out yet — never
        render send/withdraw/swap/internal-transfer actions in that case. */}
        {wallet.capabilities != null && (
          <>
            <button
              onClick={onSwap}
              className="w-1/3 h-[36px] text-[14px] leading-5 font-semibold bg-(--color-primary) text-(--color-text-body) rounded-sm cursor-pointer hover:opacity-90 transition-opacity"
            >
              Swap
            </button>
            <button
              onClick={onSendMoney}
              className="w-1/3 h-[36px] text-[14px] leading-5 font-semibold bg-(--color-primary) text-(--color-text-body) rounded-sm hover:opacity-90 transition-opacity"
            >
              Send Money
            </button>
          </>
        )}
        <button
          onClick={onFundWallet}
          className={`h-[36px] text-[14px] leading-5 font-semibold bg-(--color-surface-button-default) text-white rounded-sm hover:opacity-90 transition-opacity ${
            wallet.capabilities != null ? "w-1/3" : "w-full"
          }`}
        >
          Fund Wallet
        </button>
      </div>
    </>
  );
};

export default WalletHero;
