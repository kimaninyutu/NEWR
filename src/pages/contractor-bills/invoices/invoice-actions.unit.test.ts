import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";
import { contractorBillsService } from "@/api/services/contractor-bills.service";
import {
  belowPaymentMinimum,
  canPayInvoice,
} from "../payments/use-bill-payment";
import { baseLineCount } from "../shared/read-formatters";
import {
  canCancelInvoice,
  canEditIssuedInvoice,
  canVoidInvoice,
  editIssuedInvoice,
  sameCents,
  validInvoiceAmount,
  voidInvoice,
} from "./invoice-actions";

vi.mock("@/api/services/contractor-bills.service", () => ({
  billHireResource: (hireId: string, resource: string) =>
    `${hireId}/${resource}`,
  contractorBillsService: { patch: vi.fn(), post: vi.fn() },
}));

function invoice(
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
const payment = (status: string | null) => ({
  status,
  failure_reason: null,
  paid_at: null,
  settled_run_id: null,
});

describe("invoice correction rules", () => {
  it("edits only issued, invoice-billed invoices with no payment started", () => {
    expect(canEditIssuedInvoice(invoice())).toBe(true);
    expect(canEditIssuedInvoice(invoice({ payment: payment("failed") }))).toBe(
      true,
    );
    expect(
      canEditIssuedInvoice(invoice({ payment: payment("processing") })),
    ).toBe(false);
    expect(canEditIssuedInvoice(invoice({ status: "ready" }))).toBe(false);
    expect(canEditIssuedInvoice(invoice({ payment_channel: "payroll" }))).toBe(
      false,
    );
  });

  it("voids unpaid issued or ready invoices, and paid ones", () => {
    expect(canVoidInvoice(invoice())).toBe(true);
    expect(canVoidInvoice(invoice({ status: "ready" }))).toBe(true);
    expect(canVoidInvoice(invoice({ status: "paid" }))).toBe(true);
    expect(canVoidInvoice(invoice({ payment: payment("pending") }))).toBe(
      false,
    );
    for (const status of [
      "open",
      "cancelled",
      "void",
      "settled_by_payroll",
    ] as const)
      expect(canVoidInvoice(invoice({ status }))).toBe(false);
  });

  it("cancels only unpaid one-offs", () => {
    expect(canCancelInvoice(invoice({ kind: "one_off" }))).toBe(true);
    expect(canCancelInvoice(invoice())).toBe(false);
  });

  it("pays the balance due, not the total", () => {
    const credited = invoice({
      total: "9500.0000",
      credited_amount: "9000.0000",
      balance_due: "500.0000",
    });
    expect(canPayInvoice(credited)).toBe(true);
    expect(canPayInvoice({ ...credited, balance_due: "0.0000" })).toBe(false);
  });
});

describe("validInvoiceAmount", () => {
  it("accepts positive amounts with separators and two decimals", () => {
    expect(validInvoiceAmount("8,900.50")).toBe(true);
  });
  it.each(["0", "-5", "12.345", "abc"])("rejects %s", (value) => {
    expect(validInvoiceAmount(value)).toBe(
      "Enter a positive amount with at most two decimal places",
    );
  });
});

describe("sameCents", () => {
  it("treats a 4-decimal total and its rounded cents as the same", () => {
    expect(sameCents("181.67", "181.6667")).toBe(true);
    expect(sameCents("200", "181.6667")).toBe(false);
  });
});

describe("belowPaymentMinimum", () => {
  const small = invoice({ invoice_id: "small", balance_due: "15.0000" });
  const exact = invoice({ invoice_id: "exact", balance_due: "50.0000" });
  it("finds balances under the wallet's minimum transaction", () => {
    expect(belowPaymentMinimum([small, exact, invoice()], "50")).toEqual([
      small,
    ]);
  });
  it("finds nothing when the wallet has no minimum", () => {
    expect(belowPaymentMinimum([small], undefined)).toEqual([]);
    expect(belowPaymentMinimum([small], "0")).toEqual([]);
  });
});

describe("baseLineCount", () => {
  const line = {
    label: "Contract fee",
    rate: "8000.0000",
    from: "2026-11-06",
    to: "2026-11-10",
    days: 5,
    cycle_days: 14,
    amount: "2857.1429",
  };
  it("counts one row per base line", () => {
    expect(baseLineCount(invoice({ base_lines: [line, line] }))).toBe(2);
  });
  it("falls back to one row for an older invoice with a base amount", () => {
    expect(baseLineCount(invoice())).toBe(1);
    expect(baseLineCount(invoice({ base_amount: "0.0000" }))).toBe(0);
  });
});

describe("invoice correction requests", () => {
  const response = (data: unknown) => ({ data: { data } });
  beforeEach(() => {
    vi.mocked(contractorBillsService.patch).mockResolvedValue(
      response({ invoice: invoice() }) as never,
    );
    vi.mocked(contractorBillsService.post).mockResolvedValue(
      response({ invoice: invoice(), replacement: null }) as never,
    );
  });

  it("sends an edit as a bare amount and a trimmed reason", async () => {
    await editIssuedInvoice("business_01", invoice(), {
      amount: "8,900",
      reason: "  Two more review days. ",
    });
    expect(contractorBillsService.patch).toHaveBeenCalledWith(
      "hire_04/invoices/invoice_06",
      { amount: "8900", reason: "Two more review days." },
      "business_01",
    );
  });

  it("voids without reissue fields when not reissuing", async () => {
    await voidInvoice("business_01", invoice(), {
      reason: "Wrong contract",
      reissue: false,
      amount: "9,500",
    });
    expect(contractorBillsService.post).toHaveBeenCalledWith(
      "hire_04/invoices/invoice_06/void",
      { reason: "Wrong contract" },
      "business_01",
    );
  });

  it("reissues with an amount only when one is given", async () => {
    await voidInvoice("business_01", invoice(), {
      reason: "Rate was wrong",
      reissue: true,
      amount: "9,500",
    });
    expect(contractorBillsService.post).toHaveBeenLastCalledWith(
      "hire_04/invoices/invoice_06/void",
      { reason: "Rate was wrong", reissue: true, amount: "9500" },
      "business_01",
    );
    await voidInvoice("business_01", invoice(), {
      reason: "Rate was wrong",
      reissue: true,
      amount: "",
    });
    expect(contractorBillsService.post).toHaveBeenLastCalledWith(
      "hire_04/invoices/invoice_06/void",
      { reason: "Rate was wrong", reissue: true },
      "business_01",
    );
  });
});
