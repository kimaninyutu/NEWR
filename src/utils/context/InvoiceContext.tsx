/* eslint-disable react-refresh/only-export-components */
import  { createContext, useContext, useState,type ReactNode } from "react";
import { FAKE_DATA } from "@/utils/constants/mock-data";

export interface InvoiceListItem {
  id: string;
  client: string;
  date: string;
  amount: string;
  status: string;
}

export interface InvoiceDraft {
  // Business Info
  businessName: string;
  businessEmail: string;
  businessAddress: string;
  businessLocation: { country: string; state: string; city: string };
  businessZipCode: string;

  // Client Info
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  clientLocation: { country: string; state: string; city: string };
  clientZipCode: string;

  // Invoice Details
  invoiceNumber: string;
  invoiceTitle: string;
  currency: string;
  issueDate: string;
  dueDate: string;
  reminder: string;

  // Service Details
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes: string;
}

const initialDraft: InvoiceDraft = {
  businessName: "",
  businessEmail: "",
  businessAddress: "",
  businessLocation: { country: "", state: "", city: "" },
  businessZipCode: "",
  clientName: "",
  clientEmail: "",
  clientAddress: "",
  clientLocation: { country: "", state: "", city: "" },
  clientZipCode: "",
  invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
  invoiceTitle: "",
  currency: "CAD",
  issueDate: "",
  dueDate: "",
  reminder: "none",
  items: [{ id: "1", description: "", quantity: 1, unitPrice: 0, total: 0 }],
  subtotal: 0,
  tax: 0,
  discount: 0,
  total: 0,
  notes: "",
};

interface InvoiceContextType {
  invoices: InvoiceListItem[];
  draft: InvoiceDraft;
  updateDraft: (updates: Partial<InvoiceDraft>) => void;
  submitInvoice: () => void;
  resetDraft: () => void;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

export const InvoiceProvider = ({ children }: { children: ReactNode }) => {
  const [invoices, setInvoices] = useState<InvoiceListItem[]>(FAKE_DATA);
  const [draft, setDraft] = useState<InvoiceDraft>(initialDraft);

  const updateDraft = (updates: Partial<InvoiceDraft>) => {
    setDraft((prev) => ({ ...prev, ...updates }));
  };

  const submitInvoice = () => {
    const newInvoice: InvoiceListItem = {
      id: draft.invoiceNumber,
      client: draft.clientName || "Unknown Client",
      date: draft.issueDate || new Date().toLocaleDateString(),
      amount: `₦${draft.total.toLocaleString()}`,
      status: "Pending",
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    resetDraft();
  };

  const resetDraft = () => {
    setDraft({
      ...initialDraft,
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    });
  };

  return (
    <InvoiceContext.Provider
      value={{ invoices, draft, updateDraft, submitInvoice, resetDraft }}
    >
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoiceContext = () => {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error("useInvoiceContext must be used within an InvoiceProvider");
  }
  return context;
};
