import { createContext, useContext } from "react";
import type {
  BillContract,
  BillInvoice,
  BillItem,
  BillPayment,
  BillWallet,
  BillPaymentGateway,
  ItemStatus,
} from "./types";

interface BillsState {
  contracts: BillContract[];
  invoices: BillInvoice[];
  history: BillInvoice[];
  payments: BillPayment[];
  wallets: BillWallet[];
  items: BillItem[];
  addItem: (item: Omit<BillItem, "id" | "submittedDate" | "status">) => void;
  removeItem: (id: string) => void;
  reviewItem: (
    id: string,
    status: ItemStatus,
    rejectionReason?: string,
  ) => void;
  paymentGateway?: BillPaymentGateway;
}

export const BillsContext = createContext<BillsState | null>(null);
export function useBills() {
  const value = useContext(BillsContext);
  if (!value)
    throw new Error("Contractor bills must be rendered inside BillsProvider");
  return value;
}
