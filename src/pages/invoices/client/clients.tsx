import { useState } from "react";
import { Table, type Column } from "@/components/shared/table";
import { Pagination } from "@/components/shared/pagination";
import { DotsIcon } from "@/components/shared/icons";
import { AddClientModal, type ClientFormData } from "./components/add-client-modal";
import { ClientSuccessModal } from "./components/client-success-modal";
import ClientFilter from "./components/client-filter";

// TODO: Define this type based on the real API response shape
interface ClientRecord {
  id: string;
  companyName: string;
  email: string;
  country: string;
  currency: string;
}

const ClientInvoice = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [recentlyAddedClient, setRecentlyAddedClient] = useState("");

  // TODO: Replace with real API fetch (GET /clients) using React Query or useEffect
  const clients: ClientRecord[] = [];
  const totalPages = 1;

  const handleAddClient = (clientData: ClientFormData) => {
    setRecentlyAddedClient(clientData.companyName || "Client");
    setIsAddModalOpen(false);
    setIsSuccessModalOpen(true);
    // TODO: Call POST /clients API then refetch client list
  };

  const columns: Column<ClientRecord>[] = [
    { header: "Company Name", accessor: "companyName" },
    { header: "Email", accessor: "email" },
    { header: "Country", accessor: "country" },
    { header: "Currency", accessor: "currency" },
    {
      header: "",
      render: () => (
        <button className="text-gray-400 hover:text-[#3C329D] transition-colors p-2">
          <DotsIcon />
        </button>
      ),
    },
  ];

  return (
    <div className="py-8">
      {/* KPI Cards — TODO: Replace values with real API data */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
          <p className="text-sm text-[#363146] font-medium mb-2">
            Total Clients
          </p>
          <p className="text-2xl font-semibold text-[#3C329D] mb-2">—</p>
          <p className="text-xs text-[#64748B]">All Regions</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
          <p className="text-sm text-[#363146] font-medium mb-2">Rolla Users</p>
          <p className="text-2xl font-semibold text-[#FF4B4B] mb-2">—</p>
          <p className="text-xs text-[#64748B]">Verified Users</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-center items-start flex-col space-y-4">
          <p className="text-sm text-[#363146] font-medium mb-2">
            Active Invoices
          </p>
          <p className="text-2xl font-semibold text-[#DA6D1F] mb-2">—</p>
          <p className="text-xs text-[#64748B]">—</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-center items-start flex-col space-y-4">
          <p className="text-sm text-[#363146] font-medium mb-2">Total Paid</p>
          <p className="text-2xl font-semibold text-[#078900] mb-2">—</p>
          <p className="text-xs text-[#64748B]">This Month</p>
        </div>
      </div>

      <div className="bg-white mt-8 p-6 rounded-lg space-y-6">
        <ClientFilter setIsAddModalOpen={setIsAddModalOpen} />

        {clients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-[#514A68] font-medium text-base mb-1">
              No clients yet
            </p>
            <p className="text-[#8B83A4] text-sm">
              Add your first client to get started
            </p>
          </div>
        ) : (
          <Table
            data={clients}
            columns={columns}
            keyExtractor={(item) => item.id}
          />
        )}
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <AddClientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddClient}
      />

      <ClientSuccessModal
        isOpen={isSuccessModalOpen}
        clientName={recentlyAddedClient}
        onDone={() => setIsSuccessModalOpen(false)}
      />
    </div>
  );
};

export default ClientInvoice;
