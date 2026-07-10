import { InvoiceCard } from "../../invoice/components/cards";

export const ClientCard = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard title="Total Clients" value="256" subtitle="All Regions" />
      <InvoiceCard
        title="Rolla Users"
        value="$2,356M"
        subtitle="5 Invoices"
        bottomText="-3.2% vs last month"
        bottomTextType="negative"
      />
      <InvoiceCard
        title="Overdue"
        value="2 Invoice"
        subtitle="Immediate attention"
        bottomTextType="neutral"
      />
      <InvoiceCard
        title="Paid Invoice"
        value="$150,000.00"
        subtitle="3 invoices settled"
        bottomText="+14.8% vs last month"
        bottomTextType="positive"
      />
    </div>
  );
};

export default ClientCard;
