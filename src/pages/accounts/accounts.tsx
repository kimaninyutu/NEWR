import { useState } from "react";
import Button from "@/components/shared/form/button";
import { PlusIcon } from "@/components/shared/icons";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useModal } from "@/utils/hooks/useModal";
import WalletCards from "./components/wallet-cards";
import AddWalletModal from "./components/add-wallet-modal";

const Accounts = () => {
  useDocumentTitle("Rolla Business - Accounts");
  const { openModal } = useModal();
  const [refreshKey, setRefreshKey] = useState(0);
  const [existingCurrencies, setExistingCurrencies] = useState<string[]>([]);

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <h1 className="h5 text-(--color-text-heading)">Accounts</h1>
          <Button
            className="gap-2"
            onClick={() =>
              openModal(
                <AddWalletModal
                  existingCurrencies={existingCurrencies}
                  onCreate={() => setRefreshKey((k) => k + 1)}
                />,
              )
            }
            size="SMALL">
            <PlusIcon color="#fff" />
            New Account
          </Button>
        </div>

        <p className="body-md text-(--color-text-caption)">
          Manage your existing accounts and create new ones
        </p>
      </div>

      <WalletCards
        refreshKey={refreshKey}
        onWalletsLoaded={setExistingCurrencies}
      />
    </div>
  );
};

export default Accounts;
