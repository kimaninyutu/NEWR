export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  logo: string | File | null;
  companyName: string;
  notes: string;
  currency: string;
  billFrom?: {
    name: string;
    address: string;
    location: string;
  };
  billedTo: {
    name: string;
    address: string;
    location: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  onDownload?: () => void;
}

interface InvoiceTemplateOneProps {
  data: InvoiceData;
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
  }).format(amount);
};

const InvoiceTemplateOne = ({ data }: InvoiceTemplateOneProps) => {
  const logoSrc =
    data.logo instanceof File
      ? URL.createObjectURL(data.logo)
      : data.logo || undefined;

  const hasAdjustments = data.tax > 0 || data.discount > 0;

  return (
    <div className="bg-white max-w-[800px] mx-auto p-12 text-[#1D1A27] font-sans">
      {/* Header */}
      <div className="flex justify-between items-start mb-10">
        <div className="flex flex-col max-w-[200px]">
          {logoSrc && (
            <img
              src={logoSrc}
              alt={data.companyName}
              className="max-w-full max-h-[80px] object-contain object-left"
            />
          )}
          {!logoSrc && (
            <p className="text-base font-bold text-[#1D1A27]">
              {data.companyName}
            </p>
          )}
        </div>
        <div className="text-left">
          <h2 className="text-base font-bold text-[#1D1A27] mb-1">
            Invoice {data.invoiceNumber}
          </h2>
          <p className="text-sm text-[#000] font-medium mb-3">
            Issued on {data.issueDate}
          </p>
        </div>
      </div>

      {/* Bill From / To */}
      <div className="flex justify-between items-center mb-10 gap-8">
        {/* {data.billFrom && (
          <div className="flex-1">
            <p className="text-xs text-[#8B83A4] mb-3">Bill From</p>
            <p className="text-sm font-semibold text-[#1D1A27] mb-1">{data.billFrom.name}</p>
            {data.billFrom.address && (
              <p className="text-sm font-semibold text-[#000] capitalize mb-1">{data.billFrom.address}</p>
            )}
            {data.billFrom.location && (
              <p className="text-sm text-[#514A68]">{data.billFrom.location}</p>
            )}
          </div>
        )} */}
        <div className="text-left">
          <p className="text-xs text-[#000] mb-3">Billed To</p>
          <p className="text-sm font-medium text-[#000] capitalize mb-1">
            {data.billedTo.name}
          </p>
          {data.billedTo.address && (
            <p className="text-sm font-medium text-[#000] capitalize mb-1">
              {data.billedTo.address}
            </p>
          )}
          {data.billedTo.location && (
            <p className="text-sm font-medium text-[#000] capitalize">
              {data.billedTo.location}
            </p>
          )}
        </div>

        <p className="text-sm font-medium text-[#1D1A27]">
          Due on {data.dueDate}
        </p>
      </div>

      {/* Table */}
      <div className="border border-[#EEEEF4] rounded-lg overflow-hidden mb-10">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-center font-medium text-[#514A68] w-1/2">
                Description
              </th>
              <th className="px-4 py-3 text-center font-medium text-[#514A68]">
                Qty
              </th>
              <th className="px-4 py-3 text-center font-medium text-[#514A68]">
                Unit Price
              </th>
              <th className="px-4 py-3 text-center font-medium text-[#514A68]">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr
                key={item.id}
                className={index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
                <td className="px-4 py-4 text-[#1D1A27]">{item.description}</td>
                <td className="px-4 py-4 text-[#514A68] text-center">
                  {item.quantity}
                </td>
                <td className="px-4 py-4 text-[#514A68] text-center">
                  {formatCurrency(item.unitPrice, data.currency)}
                </td>
                <td className="px-4 py-4 text-[#1D1A27] font-medium text-center">
                  {formatCurrency(item.total, data.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Notes */}
      {data.notes && (
        <div className="mb-10">
          <p className="text-xs font-medium text-[#8B83A4] mb-2">Notes</p>
          <p className="text-sm text-[#514A68] leading-relaxed">{data.notes}</p>
        </div>
      )}

      {/* Summary */}
      <div className="border-t border-[#EEEEF4] pt-6">
        {hasAdjustments && (
          <div className="space-y-3 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-[#514A68]">Subtotal</span>
              <span className="font-medium text-[#1D1A27]">
                {formatCurrency(data.subtotal, data.currency)}
              </span>
            </div>
            {data.tax > 0 && (
              <div className="flex justify-between">
                <span className="text-[#514A68]">Tax ({data.tax}%)</span>
                <span className="font-medium text-[#1D1A27]">
                  {formatCurrency(
                    (data.subtotal * data.tax) / 100,
                    data.currency,
                  )}
                </span>
              </div>
            )}
            {data.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#514A68]">
                  Discount ({data.discount}%)
                </span>
                <span className="font-medium text-[#1D1A27]">
                  -
                  {formatCurrency(
                    (data.subtotal * data.discount) / 100,
                    data.currency,
                  )}
                </span>
              </div>
            )}
          </div>
        )}
        <div className="flex justify-between items-center">
          <span className="text-base font-bold text-[#1D1A27]">Total:</span>
          <span className="text-base font-bold text-[#1D1A27]">
            {formatCurrency(data.total, data.currency)}
          </span>
        </div>
      </div>

      {/* Download button */}
      {data.onDownload && (
        <div className="mt-8">
          <button
            onClick={data.onDownload}
            className="px-5 py-2 border border-[#DFDFEA] rounded text-sm font-medium text-[#363146] hover:bg-[#F8FAFC] transition-colors">
            Download Invoice
          </button>
        </div>
      )}
    </div>
  );
};

export default InvoiceTemplateOne;
