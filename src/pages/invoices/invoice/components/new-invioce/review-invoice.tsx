import { useFormContext } from "react-hook-form";
import InvoiceTemplateOne from "../invoice-templates/invoice-template-one";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";

const ReviewInvoice = () => {
  const { watch } = useFormContext<InvoiceFullType>();

  const data = watch();

  // Use API-computed totals from the ServiceDetails step (set via previewTotals)
  const subtotal = data.subtotal ?? 0;
  const total = data.total ?? 0;
  const tax = data.tax ?? 0;
  const discount = data.discount ?? 0;

  const previewData = {
    invoiceNumber: data.invoice_number || "Auto-generated on send",
    issueDate: new Date().toLocaleDateString(),
    dueDate: data.due_date ?? "",
    billFrom: {
      name: data.company_name ?? "",
      address: data.billing_address ?? "",
      location: [data.business_city, data.business_state, data.business_country]
        .filter(Boolean)
        .join(", "),
    },
    billedTo: {
      name: data.client_name ?? "",
      address: data.client_address ?? "",
      location: [data.client_city, data.client_state, data.client_country]
        .filter(Boolean)
        .join(", "),
    },
    items: (data.items ?? []).map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      total: item.total,
    })),
    subtotal,
    tax,
    discount,
    total,
    logo: data.company_logo ?? null,
    companyName: data.company_name ?? "",
    notes: data.notes ?? "",
    currency: data.currency || "NGN",
  };

  return (
    <div className="w-full pb-10">
      <div className="border border-[#EEEEF4] rounded-lg overflow-x-auto bg-white">
        <InvoiceTemplateOne data={previewData} />
      </div>
    </div>
  );
};

export default ReviewInvoice;
