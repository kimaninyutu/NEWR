import { BillsContext } from "./bills-context";
import { useState, type ReactNode } from "react";
import {
  designContracts,
  designDueInvoices,
  designHistory,
  designItems,
  designPayments,
  designWallets,
} from "./design-data";
import type { BillItem, BillPaymentGateway, ItemStatus } from "./types";

function useBillsState(paymentGateway?: BillPaymentGateway) {
  const [items, setItems] = useState(designItems);
  const addItem = (item: Omit<BillItem, "id" | "submittedDate" | "status">) =>
    setItems((current) => [
      ...current,
      {
        ...item,
        id: crypto.randomUUID(),
        submittedDate: new Date().toISOString().slice(0, 10),
        status: "Approved",
      },
    ]);
  const removeItem = (id: string) =>
    setItems((current) => current.filter((item) => item.id !== id));
  const reviewItem = (
    id: string,
    status: ItemStatus,
    rejectionReason?: string,
  ) =>
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status, rejectionReason } : item,
      ),
    );
  return {
    contracts: designContracts,
    invoices: designDueInvoices,
    history: designHistory,
    payments: designPayments,
    wallets: designWallets,
    items,
    addItem,
    removeItem,
    reviewItem,
    paymentGateway,
  };
}

export function BillsProvider({
  children,
  paymentGateway,
}: {
  children: ReactNode;
  paymentGateway?: BillPaymentGateway;
}) {
  return (
    <BillsContext.Provider value={useBillsState(paymentGateway)}>
      {children}
    </BillsContext.Provider>
  );
}
