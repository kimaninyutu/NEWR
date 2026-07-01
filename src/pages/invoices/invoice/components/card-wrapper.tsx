import {
  OutstandingIcon,
  OverdueIcon,
  PaidIcon,
  RevenueIcon,
} from "@/components/shared/icons";
import { InvoiceCard, InvoiceCardSkeleton } from "./cards";
import type { InvoiceStats } from "@/utils/lib/types/invoice.types";

interface CardWrapperProps {
  stats: InvoiceStats | null;
  loading: boolean;
}

// Stats money fields are keyed by currency — format every entry, not just the first
const formatMoneyParts = (
  moneyRecord?: Record<string, { amount: string; currency: string }>,
) => {
  if (!moneyRecord) return [];
  return Object.values(moneyRecord)
    .map(({ amount, currency }) => {
      const num = parseFloat(amount);
      if (isNaN(num)) return null;
      return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
      }).format(num);
    })
    .filter((formatted): formatted is string => formatted !== null);
};

export const CardWrapper = ({ stats, loading }: CardWrapperProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <InvoiceCardSkeleton key={i} />)}
      </div>
    );
  }

  const revenueParts = formatMoneyParts(stats?.total_revenue);
  const outstandingParts = formatMoneyParts(stats?.outstanding);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard
        title="Total Revenue"
        value={revenueParts[0] ?? "—"}
        subtitle={revenueParts.length > 1 ? revenueParts.slice(1).join(" · ") : "—"}
        bottomTextType="neutral"
        icon={<RevenueIcon />}
      />
      <InvoiceCard
        title="Outstanding"
        value={outstandingParts[0] ?? "—"}
        subtitle={outstandingParts.length > 1 ? outstandingParts.slice(1).join(" · ") : "—"}
        bottomTextType="neutral"
        icon={<OutstandingIcon />}
      />
      <InvoiceCard
        title="Overdue"
        value={stats?.overdue_count?.toString() ?? "—"}
        subtitle="—"
        bottomTextType="neutral"
        icon={<OverdueIcon />}
      />
      <InvoiceCard
        title="Paid Invoice"
        value={stats?.paid_invoice_count?.toString() ?? "—"}
        subtitle="—"
        bottomTextType="neutral"
        icon={<PaidIcon />}
      />
    </div>
  );
};

export default CardWrapper;
