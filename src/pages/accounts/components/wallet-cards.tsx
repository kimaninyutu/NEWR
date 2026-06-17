import accounts from "@/data/accounts.json";
import type { Account } from "@/utils/lib/types/accounts.types";
import WalletCard from "./wallet-card";

const WalletCards = () => {
  return (
    <div className="grid grid-cols-3 gap-4">
      {(accounts as Account[]).map((account) => (
        <WalletCard key={account.id} {...account} />
      ))}
    </div>
  );
};

export default WalletCards;
