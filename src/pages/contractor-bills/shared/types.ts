export type Currency = "CAD" | "GBP" | "USD" | "NGN";
export type ContractStatus = "Active" | "Terminated" | "Expired";
export type InvoiceStatus = "Paid" | "Overdue" | "Pending" | "Unpaid";
export type PaymentStatus = "Pending" | "Failed" | "Completed";
export type ItemStatus = "Pending" | "Approved" | "Denied";

export interface BillContract {
  id: string;
  contractor: string;
  contact: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  hourlyRate: number;
  monthlyAmount: number;
  currency: Currency;
  status: ContractStatus;
  type: "fixed" | "pay_as_you_go";
}

export interface BillItem {
  id: string;
  contractId: string;
  description: string;
  type: "Bonus" | "Expense" | "Pay as you go" | "One-off";
  amount: number;
  currency: Currency;
  date: string;
  submittedDate: string;
  status: ItemStatus;
  recurring: boolean;
  includeInMassPayment?: boolean;
  file?: File;
  rejectionReason?: string;
}

export interface BillInvoice {
  id: string;
  contractId: string;
  contractor: string;
  dueDate: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  currency: Currency;
  status: InvoiceStatus;
}

export interface BillPayment {
  id: string;
  contractor: string;
  amount: number;
  currency: Currency;
  method: string;
  status: PaymentStatus;
  invoiceId: string;
  date: string;
  reference: string;
}

export interface BillWallet {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
  active: boolean;
}

/** Implement with the billing API: requesting or confirming payment never uses a simulated OTP. */
export interface BillPaymentGateway {
  requestOtp: (request: {
    invoiceIds: string[];
    walletId: string;
  }) => Promise<{ token: string }>;
  resendOtp: (token: string) => Promise<void>;
  confirm: (request: { token: string; code: string }) => Promise<void>;
}
