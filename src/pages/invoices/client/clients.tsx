import { useState, useEffect, useRef } from "react";
import { Table, type Column } from "@/components/shared/table";
import { Pagination } from "@/components/shared/pagination";
import { DotsIcon } from "@/components/shared/icons";
import { AddClientModal } from "./components/add-client-modal";
import { ClientSuccessModal } from "./components/client-success-modal";
import ClientFilter from "./components/client-filter";
import type { CreateClientPayload, InvoiceClient } from "@/utils/lib/types/invoice.types";
import { InvoiceCardSkeleton } from "../invoice/components/cards";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { invoiceService } from "@/api/services/invoice.services";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";

interface DeleteConfirmModalProps {
  clientName: string;
  onConfirm: () => void;
  onClose: () => void;
}

const DeleteConfirmModal = ({ clientName, onConfirm, onClose }: DeleteConfirmModalProps) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
    <div
      className="bg-white rounded-lg w-[400px] p-6 shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-2">Delete Client</h2>
      <p className="text-sm text-[#514A68] mb-6">
        Are you sure you want to delete <span className="font-medium text-[#1D1A27]">{clientName}</span>?
        Clients with invoices cannot be deleted.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors text-sm"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded font-semibold text-white bg-[#F04C4C] hover:bg-[#d63d3d] transition-colors text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

const ClientInvoice = () => {
  const businessId = useSelector(selectBusinessId) as string;
  const { showSuccess, showError } = useToast();

  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [recentlyAddedClient, setRecentlyAddedClient] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [clients, setClients] = useState<InvoiceClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalClients, setTotalClients] = useState(0);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  // Edit state
  const [editingClient, setEditingClient] = useState<InvoiceClient | null>(null);

  // Delete state
  const [deletingClient, setDeletingClient] = useState<InvoiceClient | null>(null);

  // Row dropdown state
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchClients = async () => {
      if (!businessId) return;
      setLoading(true);
      try {
        const res = await invoiceService.listClients(businessId, {
          page: currentPage,
          limit: 20,
        });
        if (!ignore) {
          const { clients: list, pagination } = res.data.data;
          setClients(list);
          setTotalClients(pagination.total);
          setTotalPages(Math.ceil(pagination.total / pagination.limit) || 1);
        }
      } catch (err) {
        if (!ignore) console.error(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchClients();

    return () => {
      ignore = true;
    };
  }, [businessId, currentPage, refetchTrigger]);

  const handleAddClient = async (clientData: CreateClientPayload) => {
    setIsSaving(true);
    try {
      const res = await invoiceService.createClient(businessId, clientData);
      setRecentlyAddedClient(res.data.data.company_name);
      setIsAddModalOpen(false);
      setIsSuccessModalOpen(true);
      setRefetchTrigger((prev) => prev + 1);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClient = async (clientData: CreateClientPayload) => {
    if (!editingClient) return;
    setIsSaving(true);
    try {
      await invoiceService.updateClient(businessId, editingClient.client_id, clientData);
      showSuccess("Client updated successfully");
      setEditingClient(null);
      setRefetchTrigger((prev) => prev + 1);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!deletingClient) return;
    try {
      await invoiceService.deleteClient(businessId, deletingClient.client_id);
      showSuccess("Client deleted");
      setDeletingClient(null);
      setRefetchTrigger((prev) => prev + 1);
    } catch (err) {
      showError(getErrorMessage(err));
    }
  };

  const columns: Column<InvoiceClient>[] = [
    { header: "Company Name", accessor: "company_name" },
    { header: "Email", accessor: "email" },
    { header: "Country", accessor: "country" },
    { header: "Currency", accessor: "currency" },
    {
      header: "",
      render: (item) => {
        const idx = clients.indexOf(item);
        const opensUpward = idx >= clients.length - 2;
        return (
        <div className="relative" ref={openMenuId === item.client_id ? menuRef : null}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((prev) => (prev === item.client_id ? null : item.client_id));
            }}
            className="text-gray-400 hover:text-[#3C329D] transition-colors p-2"
          >
            <DotsIcon />
          </button>
          {openMenuId === item.client_id && (
            <div className={`absolute right-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg w-32 ${opensUpward ? "bottom-[calc(100%+2px)]" : "top-[calc(100%+2px)]"}`}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingClient(item);
                  setOpenMenuId(null);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeletingClient(item);
                  setOpenMenuId(null);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#F04C4C] hover:bg-[#FFF5F5] transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>
        );
      },
    },
  ];

  return (
    <div className="py-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {loading ? (
          [...Array(4)].map((_, i) => <InvoiceCardSkeleton key={i} />)
        ) : (
          <>
            <div className="min-w-[260px] h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
              <p className="text-sm text-[#363146] font-medium">Total Clients</p>
              <p className="text-2xl font-semibold text-[#3C329D] ">{totalClients}</p>
              <p className="text-xs text-[#64748B]">All Regions</p>
            </div>
            <div className="min-w-[260px] h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
              <p className="text-sm text-[#363146] font-medium">Rolla Users</p>
              <p className="text-2xl font-semibold text-[#FF4B4B]">—</p>
              <p className="text-xs text-[#64748B]">Verified Users</p>
            </div>
            <div className="min-w-[260px] h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
              <p className="text-sm text-[#363146] font-medium">Active Invoices</p>
              <p className="text-2xl font-semibold text-[#DA6D1F]">—</p>
              <p className="text-xs text-[#64748B]">—</p>
            </div>
            <div className="min-w-[260px] h-[172px] bg-white border border-[#EEEEF4] rounded p-[24px] flex justify-start items-start flex-col space-y-4">
              <p className="text-sm text-[#363146] font-medium">Total Paid</p>
              <p className="text-2xl font-semibold text-[#078900]">—</p>
              <p className="text-xs text-[#64748B]">This Month</p>
            </div>
          </>
        )}
      </div>

      <div className="bg-white mt-8 p-6 rounded-lg space-y-6">
        <ClientFilter setIsAddModalOpen={setIsAddModalOpen} onSearch={setSearchQuery} />

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 rounded bg-[#F3F4F6] animate-pulse" />
            ))}
          </div>
        ) : (() => {
          const filteredClients = searchQuery.trim()
            ? clients.filter((c) => {
                const q = searchQuery.toLowerCase();
                return (
                  c.company_name.toLowerCase().includes(q) ||
                  c.email.toLowerCase().includes(q) ||
                  c.contact_name?.toLowerCase().includes(q) ||
                  c.country?.toLowerCase().includes(q)
                );
              })
            : clients;

          if (filteredClients.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-[#514A68] font-medium text-base mb-1">
                  {searchQuery.trim() ? "No results found" : "No clients yet"}
                </p>
                <p className="text-[#8B83A4] text-sm">
                  {searchQuery.trim()
                    ? "Try adjusting your search"
                    : "Add your first client to get started"}
                </p>
              </div>
            );
          }

          return (
            <Table
              data={filteredClients}
              columns={columns}
              keyExtractor={(item) => item.client_id}
            />
          );
        })()}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Add client modal */}
      <AddClientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddClient}
        isSaving={isSaving}
      />

      {/* Edit client modal */}
      <AddClientModal
        isOpen={!!editingClient}
        onClose={() => setEditingClient(null)}
        onSave={handleEditClient}
        isSaving={isSaving}
        title="Edit Client"
        initialValues={
          editingClient
            ? {
                company_name: editingClient.company_name,
                email: editingClient.email,
                contact_name: editingClient.contact_name ?? undefined,
                currency: editingClient.currency ?? undefined,
                billing_address: editingClient.billing_address ?? undefined,
                country: editingClient.country ?? undefined,
                state: editingClient.state ?? undefined,
                city: editingClient.city ?? undefined,
                zip_code: editingClient.zip_code ?? undefined,
              }
            : undefined
        }
      />

      {/* Delete confirmation modal */}
      {deletingClient && (
        <DeleteConfirmModal
          clientName={deletingClient.company_name}
          onConfirm={handleDeleteClient}
          onClose={() => setDeletingClient(null)}
        />
      )}

      <ClientSuccessModal
        isOpen={isSuccessModalOpen}
        clientName={recentlyAddedClient}
        onDone={() => setIsSuccessModalOpen(false)}
      />
    </div>
  );
};

export default ClientInvoice;
