import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { transactionService } from "@/api/services/transaction.service";
import type { Transaction } from "@/utils/lib/types/transaction.types";
import WalletHero from "./components/wallet-hero";
import MonthlySummary from "./components/monthly-summary";
import AccountInformation from "./components/account-information";
import RecentTransactions from "./components/recent-transactions";
import TransactionDetailModal from "@/pages/transactions/components/transaction-detail-modal";
import TransactionLimits from "./components/transaction-limits";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import type { WalletStatsQuery } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useSelector } from "react-redux";
import type { WalletData, WalletStats } from "@/utils/lib/types/wallet.types";
import { useModal } from "@/utils/hooks/useModal";
import FundCadWallet from "./components/fund-wallet/fund-card-wallet";
import FundOtherWallet from "./components/fund-wallet/fund-other-wallet";
import AddInteracEmailModal from "./components/interac-email/add-interac-email-modal";

interface WalletDetailProps {
  onInteracEmailLinked?: () => void;
}

const WalletDetails = ({ onInteracEmailLinked }: WalletDetailProps) => {
  const { openModal } = useModal();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const {
    queryFn: fetchWalletById,
    data: wallet,
    loading,
  } = useRequest<string, string, WalletData>(
    walletService.walletById,
    businessId ?? "",
  );

  useEffect(() => {
    if (id) fetchWalletById(id);
  }, [fetchWalletById, id]);

  const {
    queryFn: fetchWalletStats,
    data: stats,
    loading: statsLoading,
  } = useRequest<WalletStatsQuery, string, WalletStats>(
    walletService.walletStats,
    businessId as string,
  );
  const interacEmailStatus = wallet?.interac_email_status ?? null;

  useEffect(() => {
    if (id && businessId) fetchWalletStats({ walletId: id });
  }, [fetchWalletStats, id, businessId]);

  const handlePeriodChange = (period: string) => {
    if (id && businessId) fetchWalletStats({ walletId: id, period });
  };

  useDocumentTitle(`Rolla Business - ${wallet?.currency ?? ""} Wallet`);

  useEffect(() => {
    if (!businessId || !wallet?.currency) return;
    let ignore = false;

    const fetchWalletTransactions = async () => {
      setTransactionsLoading(true);
      try {
        const res = await transactionService.listTransactions(businessId, {
          page: 1,
          limit: 5,
          currency: wallet.currency,
        });
        if (!ignore) setTransactions(res.data.data.results);
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load wallet transactions:", err);
          setTransactions([]);
        }
      } finally {
        if (!ignore) setTransactionsLoading(false);
      }
    };

    void fetchWalletTransactions();

    return () => {
      ignore = true;
    };
  }, [businessId, wallet?.currency]);

  const handlerFundWallet = () => {
    if (!wallet) return;
    if (wallet.currency === "CAD") {
      if (wallet.interac_email) {
        openModal(<FundCadWallet data={wallet} />);
      } else {
        openModal(
          <AddInteracEmailModal
            currency={wallet.currency}
            interacEmailStatus={interacEmailStatus}
            onLinked={onInteracEmailLinked}
          />,
        );
      }
    } else {
      openModal(<FundOtherWallet data={wallet} />);
    }
  };

  return (
    <div className="w-full flex flex-col">
      <div className="flex flex-col gap-1">
        <h1 className="body-md font-semibold text-(--color-text-heading)">
          {wallet?.currency} Wallet
        </h1>
        <span className="body-sm text-(--color-text-caption)">
          View your wallet details
        </span>
      </div>

      <div className="w-full flex flex-col md:flex-row gap-8 mt-8">
        <div className="w-full lg:w-1/2 flex flex-col">
          <WalletHero
            wallet={wallet}
            isLoading={loading}
            onSwap={() => navigate(`/swap?currency=${wallet?.currency ?? ""}`)}
            onSendMoney={() => navigate(`/wallet/${id}/send-fund`)}
            onFundWallet={handlerFundWallet}
          />
        </div>

        <div className="w-full lg:w-1/2 flex flex-col">
          <MonthlySummary
            stats={stats}
            isLoading={statsLoading}
            onPeriodChange={handlePeriodChange}
          />
        </div>
      </div>

      <AccountInformation
        data={wallet}
        onInteracEmailLinked={() => id && fetchWalletById(id)}
      />

      <div className="w-full flex flex-col-reverse sm:flex-row mt-[30px] sm:mt-10 gap-8">
        <RecentTransactions
          transactions={transactions}
          isLoading={transactionsLoading}
          onRowClick={(tx) => setSelectedTransaction(tx)}
        />
        <TransactionLimits
          limits={wallet?.limits}
          currency={wallet?.currency ?? "USD"}
        />
      </div>

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
};

export default WalletDetails;
