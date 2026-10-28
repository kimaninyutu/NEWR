import { StatsCard } from "@/components/common/cards";
import {
  InfoIcon,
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
          icon: (
            <svg
              width="19"
              height="19"
              viewBox="0 0 19 19"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5.83337 9.16634H12.5M17.5 9.16634C17.5 13.7687 13.7691 17.4997 9.16671 17.4997C4.56433 17.4997 0.833374 13.7687 0.833374 9.16634C0.833374 4.56397 4.56433 0.833008 9.16671 0.833008C13.7691 0.833008 17.5 4.56397 17.5 9.16634Z"
                stroke-width="1.66667"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#F04C4C"
              />
            </svg>
          ),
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
