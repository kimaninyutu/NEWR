import { useCallback, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  billHireResource,
  contractorBillsService,
} from "@/api/services/contractor-bills.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { BillUpload } from "@/utils/lib/types/contractor-bills.types";
import { useContractorRead } from "../shared/use-contractor-read";
import { bareAmount } from "../invoices/invoice-actions";

// The invoice cycle on the Payments tab. When the business issues invoices
// itself, an ended cycle waits as `ready` drafts until it generates them;
// with automatic issuing the card only ever shows the last issue run.

export interface InvoiceCycle {
  period_start: string;
  period_end: string;
  active_contractors: number;
  // False while ready drafts are waiting to be generated.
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

export type InvoiceChangeType =
  "rate_increase" | "rate_decrease" | "correction";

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
  // Uploaded through the contract-item upload URL before the edit is sent.
  agreement: File | null;
  apply_to_future: boolean;
}

const CYCLE = "invoice-cycle";
const DRAFTS = `${CYCLE}/drafts`;

// `cycle` is null before the business has any cycle invoice.
export function useInvoiceCycle() {
  const read = useContractorRead<InvoiceCycle | null>(CYCLE);
  return {
    cycle: read.data ?? null,
    loading: read.loading,
    error: read.error,
    reload: read.reload,
  };
}

export type PrepareSkipReason =
  "paid_through_payroll" | "pending_items" | "nothing_to_bill";
export interface PrepareSkip {
  hire_id: string;
  contract_number: string;
  reason: PrepareSkipReason;
}
export const prepareSkipReasons: Record<PrepareSkipReason, string> = {
  paid_through_payroll: "Paid through payroll",
  pending_items: "Has invoice items waiting for a decision",
  nothing_to_bill: "Nothing to bill this cycle",
};

// Every cycle action answers with the business's full list of ready drafts.
interface DraftsResult {
  drafts: CycleDraftInvoice[];
}
export interface PrepareResult extends DraftsResult {
  prepared: number;
  skipped: PrepareSkip[];
}
export interface RegenerateResult extends DraftsResult {
  regenerated: number;
}
export interface BackfillResult extends DraftsResult {
  created: number;
}
export interface BackfillRange {
  from: string;
  to: string;
}

export function useCycleDrafts() {
  const businessId = useSelector(selectBusinessId);
  const read = useContractorRead<CycleDraftInvoice[]>(DRAFTS);
  // The latest drafts a write returned, laid over the read it was made on;
  // a fresh read replaces them.
  const [written, setWritten] = useState<{
    source?: CycleDraftInvoice[];
    drafts: CycleDraftInvoice[];
  }>({ drafts: [] });
  const uploads = useRef(new Map<File, BillUpload>());
  const drafts =
    written.source && written.source === read.data
      ? written.drafts
      : (read.data ?? []);
  const write = useCallback(
    async <T extends object>(resource: string, body: object) => {
      if (!businessId) throw new Error("Select a business first.");
      const response = await contractorBillsService.post<T>(
        `${CYCLE}/${resource}`,
        body,
        businessId,
      );
      return response.data.data;
    },
    [businessId],
  );
  const show = useCallback(
    (next: CycleDraftInvoice[]) =>
      setWritten({ source: read.data, drafts: next }),
    [read.data],
  );
  const adjust = useCallback(
    async (draft: CycleDraftInvoice, adjustment: InvoiceAdjustment) => {
      if (!businessId) throw new Error("Select a business first.");
      const { agreement, ...values } = adjustment;
      let upload: BillUpload | undefined;
      if (agreement) {
        upload = uploads.current.get(agreement);
        if (!upload) {
          upload = await contractorBillsService.upload(
            billHireResource(draft.hire_id, "contract/items/presigned-url"),
            agreement,
            businessId,
          );
          uploads.current.set(agreement, upload);
        }
      }
      const response = await contractorBillsService.patch<CycleDraftInvoice>(
        `${DRAFTS}/${encodeURIComponent(draft.invoice_id)}`,
        {
          ...values,
          amount: bareAmount(values.amount),
          reason: values.reason.trim(),
          agreement_file_key: upload?.file_key ?? null,
        },
        businessId,
      );
      const updated = response.data.data;
      setWritten((state) => ({
        source: read.data,
        drafts: (state.source && state.source === read.data
          ? state.drafts
          : (read.data ?? [])
        ).map((row) => (row.invoice_id === updated.invoice_id ? updated : row)),
      }));
    },
    [businessId, read.data],
  );
  const generate = useCallback(
    async (invoiceIds: string[]) =>
      (
        await write<{ generated: number }>("generate", {
          invoice_ids: invoiceIds,
        })
      ).generated,
    [write],
  );
  // Closes every started cycle as a ready draft now, ahead of its end date.
  const prepare = useCallback(async () => {
    const result = await write<PrepareResult>("prepare", {});
    show(result.drafts);
    return result;
  }, [write, show]);
  // Reprices the ready drafts at each contract's current rate.
  const regenerate = useCallback(async () => {
    const result = await write<RegenerateResult>("regenerate", {});
    show(result.drafts);
    return result;
  }, [write, show]);
  // Bills past periods that were never invoiced.
  const backfill = useCallback(
    async (range: BackfillRange) => {
      const result = await write<BackfillResult>("backfill", range);
      show(result.drafts);
      return result;
    },
    [write, show],
  );
  return {
    drafts,
    loading: read.loading,
    error: read.error,
    reload: read.reload,
    adjust,
    generate,
    prepare,
    regenerate,
    backfill,
  };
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
) =>
  `${cycleDay(cycle.period_start)} - ${cycleDay(cycle.period_end, withYear)}`;
// "Oct 1 - Oct 28"
export function shortPeriod(start: string, end: string) {
  const format = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
    });
  return `${format(start)} - ${format(end)}`;
}
