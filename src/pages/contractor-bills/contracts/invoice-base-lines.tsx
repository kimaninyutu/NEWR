import type {
  ContractorInvoice,
  InvoiceBaseLine,
} from "@/utils/lib/types/contractor-bills.types";
import { billMoney } from "../shared/read-formatters";
import { shortPeriod } from "../invoice-cycle/invoice-cycle";

type PricedInvoice = Pick<
  ContractorInvoice,
  "base_lines" | "base_amount" | "currency"
>;

// "Nov 6 - Nov 15 · 10 of 16 days"; a line covering the whole cycle shows
// just its dates.
function baseLineDetail(line: InvoiceBaseLine) {
  const period = shortPeriod(line.from, line.to);
  return line.days < line.cycle_days
    ? `${period} · ${line.days} of ${line.cycle_days} days`
    : period;
}

function BaseLineRow({
  label,
  detail,
  amount,
}: {
  label: string;
  detail: string;
  amount: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs">
      <div>
        <p>{label}</p>
        <p className="mt-1 text-(--color-text-caption)">{detail}</p>
      </div>
      <p>{amount}</p>
    </div>
  );
}

// The contract fee rows of an invoice: one per rate period, so a mid-cycle
// rate change shows as two prorated lines.
export default function InvoiceBaseLines({
  invoice,
  fallbackLabel,
}: {
  invoice: PricedInvoice;
  /** Label for an older invoice that has a base amount but no lines. */
  fallbackLabel: string;
}) {
  // Empty for pay-as-you-go invoices and for invoices issued before lines
  // were recorded; the latter still carry a `base_amount`.
  if (!invoice.base_lines.length)
    return Number(invoice.base_amount) > 0 ? (
      <BaseLineRow
        label={fallbackLabel}
        detail="Fixed Rate"
        amount={billMoney(invoice.base_amount, invoice.currency)}
      />
    ) : null;
  return invoice.base_lines.map((line) => (
    <BaseLineRow
      key={`${line.from}-${line.to}`}
      label={line.label}
      detail={baseLineDetail(line)}
      amount={billMoney(line.amount, invoice.currency)}
    />
  ));
}
