import { useEffect } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import WalletCard from "./wallet-card";
import type { WalletData } from "@/utils/lib/types/wallet.types";

interface WalletCardsProps {
  refreshKey?: number;
  /** Called with currency codes whenever wallets finish loading */
  onWalletsLoaded?: (currencies: string[]) => void;
}

const WalletCards = ({ refreshKey = 0, onWalletsLoaded }: WalletCardsProps) => {
  const businessId = useSelector(selectBusinessId);

  const { queryFn: fetchWallets, data: wallets, loading, error } = useRequest<
    undefined,
    string,
    WalletData[]
  >(
    walletService.listWallets,
    businessId as string,
  );
  // Per-currency verification status (action_required/under_review/approved/…)
  // drives each global-currency card's badge and action — a wallet's own
  // "pending" status alone doesn't tell us which of those states it's in.
  const { queryFn: fetchVerification, data: verification } = useRequest(
    walletService.getWalletVerification,
    businessId as string,
  );

  useEffect(() => {
    fetchWallets(undefined);
    fetchVerification(undefined, {});
  }, [fetchWallets, fetchVerification, refreshKey]);

  // Notify parent whenever the wallet list updates
  useEffect(() => {
    if (wallets) {
      onWalletsLoaded?.(wallets.map((w) => w.currency));
    }
  }, [wallets, onWalletsLoaded]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8 sm:gap-10 my-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="w-full h-[182px] bg-(--color-surface-primary) border border-[#EEEEF4] rounded p-6 flex flex-col justify-between animate-pulse">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1.5">
                <div className="h-4 w-16 bg-gray-200 rounded" />
                <div className="h-3 w-28 bg-gray-100 rounded" />
              </div>
              <div className="h-5 w-14 bg-gray-200 rounded" />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="h-3 w-24 bg-gray-100 rounded" />
              <div className="h-7 w-36 bg-gray-200 rounded" />
              <div className="h-3 w-32 bg-gray-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="body-sm text-(--color-text-caption)">
        Failed to load wallets. Please refresh.
      </p>
    );
  }

  const walletList = wallets ?? [];

  if (walletList.length === 0) {
    return (
      <p className="body-sm text-(--color-text-caption)">
        No wallets yet. Create one to get started.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8 sm:gap-10 my-6">
      {walletList.map((wallet) => (
        <WalletCard
          key={wallet.account_id}
          {...wallet}
          verification={verification}
        />
      ))}
    </div>
  );
};

export default WalletCards;
