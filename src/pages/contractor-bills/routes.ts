export const billsRoutes = {
  overview: "/contractor-bills",
  contracts: "/contractor-bills/contracts",
  payments: "/contractor-bills/payments",
  pay: "/contractor-bills/pay",
} as const;
export const billContractPath = (id: string) =>
  `${billsRoutes.contracts}/${encodeURIComponent(id)}`;
export const billPaymentPath = (id: string) =>
  `${billsRoutes.payments}/${encodeURIComponent(id)}`;
