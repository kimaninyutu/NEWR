import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InvoiceTemplateOne, {
  type InvoiceData,
} from "@/pages/invoices/invoice/components/invoice-templates/invoice-template-one";
import type { BillContract, BillInvoice } from "./types";
import { date } from "./formatters";

export function invoiceData(
  invoice: BillInvoice,
  contract: BillContract,
): InvoiceData {
  return {
    invoiceNumber: invoice.id,
    issueDate: date(invoice.periodStart),
    dueDate: date(invoice.dueDate),
    logo: null,
    companyName: contract.contact,
    notes: "",
    currency: invoice.currency,
    billFrom: { name: contract.contact, address: "", location: "" },
    billedTo: { name: "Rolla", address: "", location: "" },
    items: [
      {
        id: invoice.id,
        description:
          contract.type === "fixed" ? "Monthly payment" : "Contractor services",
        quantity: 1,
        unitPrice: invoice.amount,
        total: invoice.amount,
      },
    ],
    subtotal: invoice.amount,
    tax: 0,
    discount: 0,
    total: invoice.amount,
  };
}

export function downloadBillInvoice(
  invoice: BillInvoice,
  contract: BillContract,
) {
  const frame = document.createElement("iframe");
  frame.title = `Print invoice ${invoice.id}`;
  frame.style.cssText =
    "position:fixed;left:-10000px;width:900px;height:1200px;border:0";
  const styles = Array.from(
    document.querySelectorAll('style,link[rel="stylesheet"]'),
  )
    .map((element) => element.outerHTML)
    .join("");
  frame.srcdoc = `<!doctype html><html><head><title>${invoice.id.replace(/[^\w/-]/g, "")}</title>${styles}</head><body>${renderToStaticMarkup(createElement(InvoiceTemplateOne, { data: invoiceData(invoice, contract) }))}</body></html>`;
  frame.onload = async () => {
    await frame.contentDocument?.fonts.ready;
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 1000);
  };
  document.body.appendChild(frame);
}
