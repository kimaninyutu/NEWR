/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { CLIENT_DATA } from "@/utils/constants/mock-data";
import { Table, type Column } from "@/components/shared/table";
import { Pagination } from "@/components/shared/pagination";
import { DotsIcon } from "@/components/shared/icons";
import { AddClientModal } from "./components/add-client-modal";
import { ClientSuccessModal } from "./components/client-success-modal";
import ClientFilter from "./components/client-filter";

const ClientInvoice = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [recentlyAddedClient, setRecentlyAddedClient] = useState("");

  const handleAddClient = (clientData: any) => {
    setRecentlyAddedClient(clientData.companyName || "Client");
    setIsAddModalOpen(false);
    setIsSuccessModalOpen(true);
  };

  const columns: Column<(typeof CLIENT_DATA)[0]>[] = [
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
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4  ">
          <p className="text-sm text-[#363146] font-medium mb-2">
            Total Clients
          </p>
          <p className="text-2xl font-semibold text-[#3C329D] mb-2">124</p>
          <p className="text-xs text-[#64748B]">All Regions</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4  ">
          <p className="text-sm text-[#363146] font-medium mb-2">Rolla Users</p>
          <p className="text-2xl font-semibold text-[#FF4B4B] mb-2">30</p>
          <p className="text-xs text-[#64748B]">Verified Users</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-center items-start flex-col space-y-4  ">
          <p className="text-sm text-[#363146] font-medium mb-2">
            Active Invoices
          </p>
          <p className="text-2xl font-semibold text-[#DA6D1F] mb-2">7</p>
          <p className="text-xs text-[#64748B]">$12,000</p>
        </div>
        <div className="min-w-[260px] h-[140px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-center items-start flex-col space-y-4  ">
          <p className="text-sm text-[#363146] font-medium mb-2">Total Paid</p>
          <p className="text-2xl font-semibold text-[#078900] mb-2">
            $150,000.00
          </p>
          <p className="text-xs text-[#64748B]">This Month</p>
        </div>
      </div>

      <div className="bg-white mt-8 p-6 rounded-lg space-y-6">
        <ClientFilter setIsAddModalOpen={setIsAddModalOpen} />

        <Table
          data={CLIENT_DATA}
          columns={columns}
          keyExtractor={(item) => item.id}
        />
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={10}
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
