import { ModalShell } from "../../common/modal-shell";
import { formatMoney } from "../../common/format-money";
import type { PaidTotal } from "./payments-view";

interface PaidTotalsModalProps {
  totals: PaidTotal[];
  /** Which month the totals cover, as the tile words it. */
  caption: string;
}

/** Every currency paid this month, opened from the Total Paid tile. */
export const PaidTotalsModal = ({ totals, caption }: PaidTotalsModalProps) => (
  <ModalShell title="Total Paid">
    <p className="body-sm text-(--color-text-caption)">{caption}</p>
    <ul className="mt-4 mb-2 divide-y divide-[#EEEEF4]">
      {totals.map(({ currency, amount }) => (
        <li key={currency} className="flex items-center justify-between py-3 body-sm">
          <span className="text-[#514A68]">{currency}</span>
          <span className="text-[#1D1A27]">{formatMoney(amount, currency, 2)}</span>
        </li>
      ))}
    </ul>
  </ModalShell>
);
