import type { ReactNode } from "react";
import { AlertIcon, MinusIcon, USDIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollPaymentsPage } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";
import { LoadingStatus, StatCardShimmer } from "../../common/shimmer";
import { PaidTotalsModal } from "./paid-totals-modal";
import { type PaidTotal, paidMonthCaption, paidTotals } from "./payments-view";

interface StatCardProps {
  label: string;
  icon: ReactNode;
  /** One figure, or the same figure in each currency, all at the same size. */
  values: string[];
  /** Under the values, e.g. a way to see the ones that did not fit. */
  more?: ReactNode;
  caption: string;
  primary?: boolean;
}

const StatCard = ({ label, icon, values, more, caption, primary }: StatCardProps) => (
  <article className="min-h-[120px] border border-[#EEEEF4] bg-white px-4 py-3 space-y-3">
    <div className="flex items-center gap-1.5 body text-[#363146]">
      <span className="shrink-0">{icon}</span>
      {label}
    </div>
    <div className="mt-3">
      {values.map((value) => (
        <p key={value} className={`h5 ${primary ? "text-[#3C329D]" : "text-[#1D1A27]"}`}>
          {value}
        </p>
      ))}
      {more}
    </div>
    <p className="mt-1 body-sm text-(--color-text-caption)">{caption}</p>
  </article>
);

const money = ({ amount, currency }: PaidTotal) => formatMoney(amount, currency, 2);

const TILES = 3;

/** Currencies the Total Paid tile shows; the rest open in a popup, so the tiles keep one height. */
const SHOWN_CURRENCIES = 2;

const moreCurrencies = (count: number) =>
  `+ ${count} more ${count === 1 ? "currency" : "currencies"}`;

/**
 * The tiles: paid this month (per currency), and payouts pending or failed.
 * Each tile is shimmer until the summary arrives, and "—" if the read failed.
 */
export const PaymentStatCards = ({
  summary,
  loading,
}: {
  /** Undefined until the payments are read, or when the read failed. */
  summary?: PayrollPaymentsPage["summary"];
  loading: boolean;
}) => {
  const { openModal } = useModal();

  if (loading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LoadingStatus label="Loading payment summary" />
        {Array.from({ length: TILES }, (_, tile) => (
          <StatCardShimmer key={tile} />
        ))}
      </div>
    );

  const paid = summary ? paidTotals(summary.total_paid) : [];
  const caption = summary ? paidMonthCaption(summary.month) : "This month";
  const hidden = paid.length - SHOWN_CURRENCIES;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        label="Total Paid"
        icon={<USDIcon />}
        primary
        values={paid.length ? paid.slice(0, SHOWN_CURRENCIES).map(money) : ["—"]}
        more={
          hidden > 0 && (
            <button
              type="button"
              onClick={() => openModal(<PaidTotalsModal totals={paid} caption={caption} />)}
              className="body-xs-semibold text-[#3C329D] underline">
              {moreCurrencies(hidden)}
            </button>
          )
        }
        caption={caption}
      />
      <StatCard
        label="Pending Transactions"
        icon={<AlertIcon />}
        values={[summary ? String(summary.pending) : "—"]}
        caption="Waiting on the payment provider"
      />
      <StatCard
        label="Failed Transactions"
        icon={<MinusIcon />}
        values={[summary ? String(summary.failed) : "—"]}
        caption="Retry from the payment's menu"
      />
    </div>
  );
};
