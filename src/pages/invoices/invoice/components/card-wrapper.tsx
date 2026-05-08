import {
  OutstandingIcon,
  OverdueIcon,
  PaidIcon,
  RevenueIcon,
} from "@/components/shared/icons";
import { InvoiceCard } from "./cards";


export const CardWrapper = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard
        title="Total Revenue"
        value="$120,000"
        subtitle="10 invoices"
        bottomText="+12.4% vs last month"
        bottomTextType="positive"
        icon={<RevenueIcon />}
      />
      <InvoiceCard
        title="Outstanding"
        value="$2,356M"
        subtitle="5 Invoices"
        bottomText="-3.2% vs last month"
        bottomTextType="negative"
        icon={<OutstandingIcon />}
      />
      <InvoiceCard
        title="Overdue"
        value="2 Invoice"
        subtitle="Immediate attention"
        bottomTextType="neutral"
        icon={<OverdueIcon />}
      />
      <InvoiceCard
        title="Paid Invoice"
        value="$150,000.00"
        subtitle="3 invoices settled"
        bottomText="+14.8% vs last month"
        bottomTextType="positive"
        icon={<PaidIcon />}
      />
    </div>
  );
};

export default CardWrapper;
