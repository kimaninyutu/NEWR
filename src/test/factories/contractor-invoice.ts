import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";

// An issued, invoice-billed cycle invoice with no payment started: payable.
export function makeContractorInvoice(
  overrides: Partial<ContractorInvoice> = {},
): ContractorInvoice {
  return {
    invoice_id: "invoice_06",
    hire_id: "hire_04",
    number: "CN-2026-001-005",
    kind: "cycle",
    contractor: null,
    period_start: "2026-11-06",
    period_end: "2026-11-19",
    due_date: "2026-11-24",
    currency: "CAD",
    base_amount: "8000.0000",
    base_lines: [],
    items_amount: "0.0000",
    total: "8000.0000",
    credited_amount: "0.0000",
    balance_due: "8000.0000",
    version: 1,
    replaces_invoice_id: null,
    replaced_by_invoice_id: null,
    void_reason: null,
    voided_at: null,
    status: "issued",
    display_status: "issued",
    payment_channel: "invoice",
    pending_items: 0,
    payment: {
      status: null,
      failure_reason: null,
      paid_at: null,
      settled_run_id: null,
    },
    ...overrides,
  };
}
