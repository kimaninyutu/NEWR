import { StatsCard } from "@/components/common/cards";
import {
  InfoIcon,
  OverdueIcon,
  RevenueIcon,
  PaidIcon,
} from "@/components/shared/icons";

export default function BillStats({
  payments = false,
}: {
  payments?: boolean;
}) {
  const cards = payments
    ? [
        {
          title: "Total Paid",
          value: "$120,000",
          subtitle: "This Month",
          bottomText: "+12.4% vs last month",
          icon: <PaidIcon />,
        },
        {
          title: "Pending Transactions",
          value: "5",
          subtitle: "Bi-Weekly Pay Run",
          bottomText: "+2 this month",
          icon: <InfoIcon />,
          warning: true,
        },
        {
          title: "Failed Transactions",
          value: "0",
          subtitle: "Bi-Weekly Pay Run",
          bottomText: "-1 vs last month",
          icon: <OverdueIcon />,
          error: true,
        },
      ]
    : [
        {
          title: "Payments Due",
          value: "$2,495.00",
          subtitle: "5 Invoices",
          bottomText: "+12.4% vs last month",
          icon: <RevenueIcon />,
        },
        {
          title: "Pending Approvals",
          value: "5",
          subtitle: "2 contracts",
          bottomText: "+2 this month",
          icon: <InfoIcon />,
          warning: true,
        },
        {
          title: "Total Paid",
          value: "$120,000",
          subtitle: "This Month",
          bottomText: "+12.4% vs last month",
          icon: <PaidIcon />,
        },
      ];
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`${card.warning ? "[&_h2]:text-(--color-text-warning)" : ""} ${card.error ? "[&_svg]:text-(--color-text-error)" : card.warning ? "[&_svg]:text-(--color-text-warning)" : ""} [&_svg]:size-4 [&_path]:stroke-current`}
        >
          <StatsCard {...card} width="min-w-0" bottomTextType="positive" />
        </div>
      ))}
    </div>
  );
}
