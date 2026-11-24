import { StatsCard, StatsCardSkeleton } from "@/components/common/cards";
import { InfoIcon, PaidIcon } from "@/components/shared/icons";
import type { ContractorPayments } from "@/utils/lib/types/contractor-bills.types";
import { billMoney } from "../shared/read-formatters";
export default function BillStats({
  summary,
  loading,
}: {
  summary?: ContractorPayments["summary"];
  loading: boolean;
}) {
  const percentage = summary?.total_paid_change_percentage;
  const cards = [
    {
      title: "Total Paid",
      value: summary
        ? summary.total_paid
            .map((total) => billMoney(total.amount, total.currency))
            .join(" / ") || "0"
        : "-",
      subtitle: summary?.month,
      bottomText:
        percentage == null
          ? undefined
          : `${percentage > 0 ? "+" : ""}${percentage}% vs last month`,
      icon: <PaidIcon />,
    },
    {
      title: "Pending Transactions",
      value: summary ? String(summary.pending) : "-",
      icon: <InfoIcon />,
    },
    {
      title: "Failed Transactions",
      value: summary ? String(summary.failed) : "-",
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 19 19"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5.83337 9.16634H12.5M17.5 9.16634C17.5 13.7687 13.7691 17.4997 9.16671 17.4997C4.56433 17.4997 0.833374 13.7687 0.833374 9.16634C0.833374 4.56397 4.56433 0.833008 9.16671 0.833008C13.7691 0.833008 17.5 4.56397 17.5 9.16634Z"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="#F04C4C"
          />
        </svg>
      ),
    },
  ];
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map((card, index) => (
        <div
          key={card.title}
          className={`${index === 1 ? "[&_h2]:text-(--color-text-warning) [&_svg]:text-(--color-text-warning)" : index === 2 ? "[&_svg]:text-(--color-text-error)" : ""} [&_svg]:size-4 [&_path]:stroke-current [&>div]:min-w-0 [&>div]:h-auto [&>div]:min-h-[172px]`}
        >
          {loading ? (
            <StatsCardSkeleton />
          ) : (
            <StatsCard
              {...card}
              width="min-w-0"
              bottomTextType={
                percentage == null
                  ? "neutral"
                  : percentage < 0
                    ? "negative"
                    : "positive"
              }
            />
          )}
        </div>
      ))}
    </div>
  );
}
