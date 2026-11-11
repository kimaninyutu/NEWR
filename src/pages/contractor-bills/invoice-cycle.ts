import { useCallback, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  billHireResource,
  contractorBillsService,
} from "@/api/services/contractor-bills.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { BillUpload } from "@/utils/lib/types/contractor-bills.types";
import { useContractorRead } from "./use-contractor-read";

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

export function useCycleDrafts() {
  const businessId = useSelector(selectBusinessId);
  const read = useContractorRead<CycleDraftInvoice[]>(DRAFTS);
  // Saved edits are laid over the read they were made on, so the table keeps
  // its order; a fresh read drops them.
  const [edited, setEdited] = useState<{
    source?: CycleDraftInvoice[];
    rows: Record<string, CycleDraftInvoice>;
  }>({ rows: {} });
  const uploads = useRef(new Map<File, BillUpload>());
  const rows = edited.source === read.data ? edited.rows : {};
  const drafts = (read.data ?? []).map(
    (draft) => rows[draft.invoice_id] ?? draft,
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
          amount: values.amount.replaceAll(",", ""),
          reason: values.reason.trim(),
          agreement_file_key: upload?.file_key ?? null,
        },
        businessId,
      );
      const updated = response.data.data;
      setEdited((current) => ({
        source: read.data,
        rows: {
          ...(current.source === read.data ? current.rows : {}),
          [updated.invoice_id]: updated,
        },
      }));
    },
    [businessId, read.data],
  );
  const generate = useCallback(
    async (invoiceIds: string[]) => {
      if (!businessId) throw new Error("Select a business first.");
      const response = await contractorBillsService.post<{
        generated: number;
      }>(`${CYCLE}/generate`, { invoice_ids: invoiceIds }, businessId);
      return response.data.data.generated;
    },
    [businessId],
  );
  return {
    drafts,
    loading: read.loading,
    error: read.error,
    reload: read.reload,
    adjust,
    generate,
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
