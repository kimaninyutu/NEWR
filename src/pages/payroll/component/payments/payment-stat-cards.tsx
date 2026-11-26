import type { ReactNode } from "react";
import { AlertIcon, MinusIcon, USDIcon } from "@/components/shared/icons";
import type { PayrollPaymentsPage } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";
import { LoadingStatus, StatCardShimmer } from "../../common/shimmer";
import { paidTotals, summaryMonth } from "./payments-view";

interface StatCardProps {
  label: string;
  icon: ReactNode;
  value: string;
  /** The same figure in other currencies. */
  others?: string[];
  caption: string;
  primary?: boolean;
}

const StatCard = ({ label, icon, value, others = [], caption, primary }: StatCardProps) => (
  <article className="min-h-[120px] border border-[#EEEEF4] bg-white px-4 py-3 space-y-3">
    <div className="flex items-center gap-1.5 body text-[#363146]">
      <span className="shrink-0">{icon}</span>
      {label}
    </div>
    <div>
      <p className={`mt-3 h5 ${primary ? "text-[#3C329D]" : "text-[#1D1A27]"}`}>{value}</p>
      {others.map((other) => (
        <p key={other} className="body-xs text-[#514A68]">
          {other}
        </p>
      ))}
    </div>
    <p className="mt-1 body-sm text-(--color-text-caption)">{caption}</p>
  </article>
);

const money = (amount: number, currency: string) => formatMoney(amount, currency, 2);

const TILES = 3;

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
  if (loading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LoadingStatus label="Loading payment summary" />
        {Array.from({ length: TILES }, (_, tile) => (
          <StatCardShimmer key={tile} />
        ))}
      </div>
    );

  const paid = summary && paidTotals(summary.total_paid);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        label="Total Paid"
        icon={<USDIcon />}
        primary
        value={paid ? money(paid.main.amount, paid.main.currency) : "—"}
        others={paid?.others.map(
          (other) => `+ ${money(other.amount, other.currency)} ${other.currency}`,
        )}
        caption={summary ? summaryMonth(summary.month) : "This month"}
      />
      <StatCard
        label="Pending Transactions"
        icon={<AlertIcon />}
        value={summary ? String(summary.pending) : "—"}
        caption="Waiting on the payment provider"
      />
      <StatCard
        label="Failed Transactions"
        icon={<MinusIcon />}
        value={summary ? String(summary.failed) : "—"}
        caption="Retry from the payment's menu"
      />
    </div>
  );
};
