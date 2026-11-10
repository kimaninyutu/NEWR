import { useCallback, useEffect, useState } from "react";

// Invoice generation is UI-only for now: the backend still issues cycle
// invoices on its own and has no endpoints for reading the cycle, generating
// its invoices or editing a draft. Everything the screens need goes through
// useInvoiceCycle, so wiring the API means replacing the preview store below
// with contractorBillsService calls and keeping these types as the contract.

export interface InvoiceCycle {
  period_start: string;
  period_end: string;
  active_contractors: number;
  // False until the business generates the cycle's invoices.
  generated: boolean;
  invoice_count: number;
}

export interface CycleDraftInvoice {
  invoice_id: string;
  hire_id: string;
  contract_number: string;
  contractor: string;
  period_start: string;
  period_end: string;
  amount: string;
  currency: string;
  status: "ready";
}

export type InvoiceChangeType = "rate_increase" | "rate_decrease" | "correction";

export const invoiceChangeTypes: { value: InvoiceChangeType; label: string }[] =
  [
    { value: "rate_increase", label: "Rate change (raise)" },
    { value: "rate_decrease", label: "Rate change (reduction)" },
    { value: "correction", label: "Correction" },
  ];

export interface InvoiceAdjustment {
  change_type: InvoiceChangeType;
  currency: string;
  amount: string;
  effective_from: string;
  reason: string;
  // The signed agreement is uploaded once the endpoint exists.
  agreement: File | null;
  apply_to_future: boolean;
}

// ---- Preview store (replace with API calls) ----
const previewDrafts: CycleDraftInvoice[] = [
  ["CN-2026-014", "Northstar Design", "188"],
  ["CN-2026-021", "Bluepeak Labs", "275"],
  ["CN-2026-038", "Meridian Build", "392"],
  ["CN-2026-052", "Atlas Field", "480"],
  ["CN-2026-067", "Harbor Works", "584"],
].map(([contract_number, contractor, amount]) => ({
  invoice_id: contract_number,
  hire_id: contract_number,
  contract_number,
  contractor,
  period_start: "2026-10-01",
  period_end: "2026-10-28",
  amount,
  currency: "USD",
  status: "ready",
}));
const preview = {
  cycle: {
    period_start: "2026-10-01",
    period_end: "2026-10-28",
    active_contractors: previewDrafts.length,
    generated: false,
    invoice_count: 0,
  } as InvoiceCycle,
  drafts: previewDrafts,
};
const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

export function useInvoiceCycle() {
  const [cycle, setCycle] = useState<InvoiceCycle>();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    void wait().then(() => {
      if (cancelled) return;
      setCycle({ ...preview.cycle });
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return { cycle, loading };
}

export function useCycleDrafts() {
  const [drafts, setDrafts] = useState<CycleDraftInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    void wait().then(() => {
      if (cancelled) return;
      setDrafts(preview.drafts.map((draft) => ({ ...draft })));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const adjust = useCallback(
    async (invoiceId: string, adjustment: InvoiceAdjustment) => {
      await wait();
      const amount = adjustment.amount.replaceAll(",", "");
      preview.drafts = preview.drafts.map((draft) =>
        draft.invoice_id === invoiceId
          ? { ...draft, amount, currency: adjustment.currency }
          : draft,
      );
      setDrafts((current) =>
        current.map((draft) =>
          draft.invoice_id === invoiceId
            ? { ...draft, amount, currency: adjustment.currency }
            : draft,
        ),
      );
    },
    [],
  );
  const generate = useCallback(async (invoiceIds: string[]) => {
    await wait();
    preview.cycle = {
      ...preview.cycle,
      generated: true,
      invoice_count: invoiceIds.length,
    };
    return invoiceIds.length;
  }, []);
  return { drafts, loading, adjust, generate };
}

// "Oct 1st"
export function cycleDay(value: string, withYear = false) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "-";
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = date.toLocaleString("en-US", { month: "short" });
  return `${month} ${day}${suffix}${withYear ? `, ${date.getFullYear()}` : ""}`;
}
// "Oct 1st - Oct 28th"
export const cyclePeriod = (
  cycle: Pick<InvoiceCycle, "period_start" | "period_end">,
  withYear = false,
) => `${cycleDay(cycle.period_start)} - ${cycleDay(cycle.period_end, withYear)}`;
// "Oct 1 - Oct 28"
export function shortPeriod(start: string, end: string) {
  const format = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
    });
  return `${format(start)} - ${format(end)}`;
}
