import { useFormContext } from "react-hook-form";
import InvoiceTemplateOne from "../invoice-templates/invoice-template-one";
import type { InvoiceFullType } from "@/utils/lib/form-validation/invoice-validation";

const ReviewInvoice = () => {
  const { watch } = useFormContext<InvoiceFullType>();

  const data = watch();

  const subtotal = data.items?.reduce((acc, item) => acc + item.total, 0) ?? 0;
  const tax = data.tax ?? 0;
  const discount = data.discount ?? 0;
  const transactionFee = data.client_pays_fee ? subtotal * 0.05 : 0;
  const total = subtotal + transactionFee + tax - discount;

  const previewData = {
    invoiceNumber: data.invoice_number,
    issueDate: data.issue_date || new Date().toLocaleDateString(),
    dueDate: data.due_date,
    billedTo: {
      name: data.client_name,
      address: data.client_address,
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
    companyName: data.company_name,
    notes: data.notes ?? "",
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
