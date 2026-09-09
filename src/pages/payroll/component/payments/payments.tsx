import { PaymentStatCards } from "./payment-stat-cards";
import { PaymentsTable } from "./payments-table";

export const Payments = () => (
  <div className="space-y-6 py-5">
    <PaymentStatCards />
    <div className="space-y-3">
      <PaymentsTable />
    </div>
  </div>
);
