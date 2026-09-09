export interface PaymentStat {
  label: string;
  value: string;
  /** Render the value in the brand colour (Total Paid). */
  primaryValue?: boolean;
  caption: string;
  delta: string;
}

export const paymentStats: PaymentStat[] = [
  {
    label: "Total Paid",
    value: "$120,000",
    primaryValue: true,
    caption: "This Month",
    delta: "+12.4% vs last month",
  },
  {
    label: "Pending Transactions",
    value: "5",
    caption: "Bi-Weekly Pay Run",
    delta: "+3 this month",
  },
  {
    label: "Failed Transactions",
    value: "0",
    caption: "Bi-Weekly Pay Run",
    delta: "-1 vs last month",
  },
];

export type PaymentStatus = "Pending" | "Failed" | "Completed";

export interface PaymentRow {
  id: string;
  employee: string;
  amount: number;
  currency: string;
  method: string;
  status: PaymentStatus;
}

export const paymentRows: PaymentRow[] = [
  {
    id: "john-smith",
    employee: "John Smith",
    amount: 4020,
    currency: "USD",
    method: "Bank Transfer",
    status: "Pending",
  },
  {
    id: "jane-doe",
    employee: "Jane Doe",
    amount: 2410,
    currency: "USD",
    method: "Bank Transfer",
    status: "Pending",
  },
  {
    id: "robert-jones",
    employee: "Robert Jones",
    amount: 4780,
    currency: "USD",
    method: "Bank Transfer",
    status: "Failed",
  },
  {
    id: "mary-brown",
    employee: "Mary Brown",
    amount: 1920,
    currency: "USD",
    method: "Bank Transfer",
    status: "Completed",
  },
];

export const paymentStatusColor: Record<PaymentStatus, string> = {
  Pending: "text-[#D98634]",
  Failed: "text-[#E34343]",
  Completed: "text-[#078900]",
};
