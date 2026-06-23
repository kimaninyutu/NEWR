import {
  OutstandingIcon,
  OverdueIcon,
  PaidIcon,
  RevenueIcon,
} from "@/components/shared/icons";
import { InvoiceCard } from "./cards";

// TODO: Replace hardcoded values with real API data (GET /invoices/summary or equivalent)
export const CardWrapper = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard
        title="Total Revenue"
        value="—"
        subtitle="—"
        bottomTextType="neutral"
        icon={<RevenueIcon />}
      />
      <InvoiceCard
        title="Outstanding"
        value="—"
        subtitle="—"
        bottomTextType="neutral"
        icon={<OutstandingIcon />}
      />
      <InvoiceCard
        title="Overdue"
        value="—"
        subtitle="—"
        bottomTextType="neutral"
        icon={<OverdueIcon />}
      />
      <InvoiceCard
        title="Paid Invoice"
        value="—"
        subtitle="—"
        bottomTextType="neutral"
        icon={<PaidIcon />}
      />
    </div>
  );
};

export default CardWrapper;
