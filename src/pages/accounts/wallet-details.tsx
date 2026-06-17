import { useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import {
  FAKE_WALLETS,
  FAKE_STATS,
  FAKE_TRANSACTIONS,
} from "@/data/wallet-fake-data";
import WalletHero from "./components/wallet-hero";
import MonthlySummary from "./components/monthly-summary";
import AccountInformation from "./components/account-information";
import RecentTransactions from "./components/recent-transactions";
import TransactionLimits from "./components/transaction-limits";

const WalletDetails = () => {
  const { id } = useParams<{ id: string }>();

  const wallet = (id && FAKE_WALLETS[id]) || Object.values(FAKE_WALLETS)[0];

  useDocumentTitle(`Rolla Business - ${wallet?.currency} Wallet`);

  const transactions = FAKE_TRANSACTIONS.map((tx) => ({
    ...tx,
    currency: wallet?.currency ?? tx.currency,
  }));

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
            onSwap={() => console.log("Swap")}
            onSendMoney={() => console.log("Send Money")}
            onFundWallet={() => console.log("Fund Wallet")}
          />
        </div>

        <div className="w-full lg:w-1/2 flex flex-col">
          <MonthlySummary stats={FAKE_STATS} />
        </div>
      </div>

      <AccountInformation data={wallet} />

      <div className="w-full flex flex-col-reverse sm:flex-row mt-[30px] sm:mt-10 gap-8">
        <RecentTransactions
          transactions={transactions}
          currency={wallet?.currency ?? "USD"}
          onViewAll={() => console.log("View all transactions")}
          onRowClick={(tx) => console.log("Transaction clicked:", tx)}
        />
        <TransactionLimits
          limits={wallet?.limits}
          currency={wallet?.currency ?? "USD"}
        />
      </div>
    </div>
  );
};

export default WalletDetails;
