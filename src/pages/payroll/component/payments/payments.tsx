import type { PayrollPaymentsPage } from "@/utils/lib/types/payroll.types";
import { useSearchedPages } from "../../common/use-searched-pages";
import { PaymentStatCards } from "./payment-stat-cards";
import { PAYMENTS_LIMIT, PaymentsTable } from "./payments-table";

/** The Payments tab: one read feeds the tiles (its summary) and the table. */
export const Payments = () => {
  const payments = useSearchedPages<PayrollPaymentsPage>("payments", PAYMENTS_LIMIT);

  return (
    <div className="space-y-6 py-5">
      <PaymentStatCards summary={payments.read.data?.summary} loading={payments.read.loading} />
      <PaymentsTable payments={payments} />
    </div>
  );
};
