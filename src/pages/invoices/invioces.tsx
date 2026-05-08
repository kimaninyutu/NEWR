import { useState } from "react";
import useDocumentTitle from "../../utils/hooks/useDocuments";
import { InvoiceBusiness } from "./invoice/invioce-business";
import ClientInvoice from "./client/clients";

const InvoicesPage = () => {
  const [tab, setTab] = useState<"invoice" | "client">("invoice");

  useDocumentTitle("Rolla Business - Invoices");
  return (
    <div className="w-full">
      <button
        className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "invoice" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
        onClick={() => setTab("invoice")}
      >
        Invoices
      </button>
      <button
        className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "client" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
        onClick={() => setTab("client")}
      >
        Clients
      </button>

      {tab === "invoice" ? (
        <div >
          <InvoiceBusiness />
        </div>
      ) : (
        <div className="">
          <ClientInvoice />
        </div>
      )}
    </div>
  );
};

export default InvoicesPage;
