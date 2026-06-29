import {
  OutstandingIcon,
  OverdueIcon,
  PaidIcon,
  RevenueIcon,
} from "@/components/shared/icons";
import { InvoiceCard } from "./cards";
import type { InvoiceStats } from "@/utils/lib/types/invoice.types";

interface CardWrapperProps {
  stats: InvoiceStats | null;
  loading: boolean;
}

const formatMoney = (moneyRecord?: Record<string, { amount: string; currency: string }>) => {
  if (!moneyRecord) return "—";
  const firstCurrency = Object.values(moneyRecord)[0];
  if (!firstCurrency) return "—";
  
  // Format with commas, assuming amount is already a decimal string
  const num = parseFloat(firstCurrency.amount);
  if (isNaN(num)) return "—";
  
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: firstCurrency.currency,
  }).format(num);
};

export const CardWrapper = ({ stats, loading }: CardWrapperProps) => {
  const revenueValue = loading ? "..." : formatMoney(stats?.total_revenue);
  const outstandingValue = loading ? "..." : formatMoney(stats?.outstanding);
  const overdueValue = loading ? "..." : stats?.overdue_count?.toString() ?? "—";
  const paidValue = loading ? "..." : stats?.paid_invoice_count?.toString() ?? "—";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard
        title="Total Revenue"
        value={revenueValue}
        subtitle="—"
        bottomTextType="neutral"
        icon={<RevenueIcon />}
      />
      <InvoiceCard
        title="Outstanding"
        value={outstandingValue}
        subtitle="—"
        bottomTextType="neutral"
        icon={<OutstandingIcon />}
      />
      <InvoiceCard
        title="Overdue"
        value={overdueValue}
        subtitle="—"
        bottomTextType="neutral"
        icon={<OverdueIcon />}
      />
      <InvoiceCard
        title="Paid Invoice"
        value={paidValue}
        subtitle="—"
        bottomTextType="neutral"
        icon={<PaidIcon />}
      />
    </div>
  );
};

export default CardWrapper;
