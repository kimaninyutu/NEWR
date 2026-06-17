import { useState } from "react";
import Button from "@/components/shared/form/button";
import { PlusIcon } from "@/components/shared/icons";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import WalletCards from "./components/wallet-cards";
import AddWalletModal from "./components/add-wallet-modal";

const Accounts = () => {
  useDocumentTitle("Rolla Business - Accounts");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="h5 text-(--color-text-heading)">Accounts</h1>
          <p className="body-md text-(--color-text-caption)">
            Manage your existing accounts and create new ones
          </p>
        </div>
        <Button className="gap-2" onClick={() => setModalOpen(true)} size="SMALL">
          <PlusIcon color="#fff" />
          New Account
        </Button>
      </div>

      <WalletCards />

      <AddWalletModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default Accounts;
