import useDocumentTitle from "@/utils/hooks/useDocuments";

const Transactions = () => {
  useDocumentTitle("Rolla Business - Transactions");

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1">
        <h1 className="h5 text-(--color-text-heading)">Transaction History</h1>

        <p className="body-md text-(--color-text-caption)">
          View your transaction history and manage your funds.
        </p>
      </div>
    </div>
  );
};

export default Transactions;
