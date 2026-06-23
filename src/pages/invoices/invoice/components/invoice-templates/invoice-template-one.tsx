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
}

interface InvoiceTemplateOneProps {
  data: InvoiceData;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const InvoiceTemplateOne = ({ data }: InvoiceTemplateOneProps) => {
  const logoSrc =
    data.logo instanceof File
      ? URL.createObjectURL(data.logo)
      : data.logo || undefined;

  return (
    <div className="bg-white max-w-[800px] mx-auto p-12 text-[#1D1A27]">
      {/* Header */}
      <div className="flex justify-between items-start mb-16">
        <div className="flex flex-col w-[80px]">
          {logoSrc && (
            <img
              src={logoSrc}
              alt={data.companyName}
              className="w-full object-cover"
            />
          )}
        </div>
        <div className="text-right">
          <h2 className="text-lg font-semibold mb-2">
            Invoice {data.invoiceNumber}
          </h2>
          <p className="text-sm text-[#363146]">Issued on {data.issueDate}</p>
        </div>
      </div>

      {/* Billed To */}
      <div className="mb-12">
        <p className="text-sm text-[#363146] mb-4">Billed to</p>
        <div className="flex justify-between items-center">
          <div>
            <p className="text=xs font-medium text-black mb-2">
              {data.billedTo.name}
            </p>
            <p className="text=xs font-medium text-black mb-2">
              {data.billedTo.address}
            </p>
            <p className="text=xs font-medium text-black mb-2">
              {data.billedTo.location}
            </p>
          </div>
          <div>
            <p className="text=xs font-medium text-black    ">
              Due on {data.dueDate}
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="border border-[#EEEEF4] rounded-lg overflow-hidden mb-12">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8FAFC] text-center">
            <tr>
              <th className="px-6 py-4 font-medium text-[#363146] w-1/2">
                Description
              </th>
              <th className="px-6 py-4 font-medium text-[#363146] text-center">
                Qty
              </th>
              <th className="px-6 py-4 font-medium text-[#363146] text-right">
                Unit Price
              </th>
              <th className="px-6 py-4 font-medium text-[#363146] text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr
                key={item.id}
                className={` ${index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"} ${
                  index === data.items.length - 1
                    ? "border-b border-[#EEEEF4]"
                    : ""
                }`}
              >
                <td className="px-6 py-4 text-[#363146]">{item.description}</td>
                <td className="px-6 py-4 text-[#363146] text-center">
                  {item.quantity}
                </td>
                <td className="px-6 py-4 text-[#363146] text-right">
                  {formatCurrency(item.unitPrice)}
                </td>
                <td className="px-6 py-4 text-[#363146] text-right">
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Notes */}
      <div className="mb-12">
        <p className="text-xs font-medium text-[#1D1A27] mb-3">Notes</p>
        <div className="border border-[#EEEEF4] rounded p-5 text-[14px] leading-[26px] text-[#514A68] ">
          <p className="mb-4">{data.notes}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="">
        <div className="space-y-4 text-sm text-[#363146] mb-5">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-[#1D1A27]">
              {formatCurrency(data.subtotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Tax({data.tax}%)</span>
            <span className="font-semibold text-[#1D1A27]">
              {formatCurrency(
                data.tax > 0 ? (data.subtotal * data.tax) / 100 : 0,
              )}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Discount ({data.discount}%)</span>
            <span className="font-semibold text-[#1D1A27]">
              -
              {formatCurrency(
                data.discount > 0 ? (data.subtotal * data.discount) / 100 : 0,
              )}
            </span>
          </div>
        </div>
        <div className="flex justify-between border-t border-[#EEEEF4] pt-5">
          <span className="font-bold text-[#1D1A27]">Total</span>
          <span className="font-bold text-[#1D1A27]">
            {formatCurrency(data.total)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default InvoiceTemplateOne;
