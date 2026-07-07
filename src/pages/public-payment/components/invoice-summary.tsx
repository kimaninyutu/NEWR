import { useState } from "react";
import type {
  PublicInvoiceData,
  PaymentOption,
} from "@/utils/lib/types/public-payment.types";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";

interface InvoiceSummaryProps {
  data: PublicInvoiceData;
  onPay: (paymentOptionId: string) => void;
  onDownload: () => void;
}

const InvoiceSummary = ({ data, onPay, onDownload }: InvoiceSummaryProps) => {
  const { invoice, payment_options } = data;
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");

  const businessName = invoice.billing_info?.company_name || "";
  const businessAddress = invoice.billing_info?.address || "";

  // Group payment options by currency
  const groupedOptions = payment_options.reduce(
    (acc, option) => {
      const currency = option.invoice_currency;
      if (!acc[currency]) {
        acc[currency] = [];
      }
      acc[currency].push(option);
      return acc;
    },
    {} as Record<string, PaymentOption[]>,
  );

  return (
    <div className="text-[#1D1A27]">
      {/* Invoice Details Section */}
      <div className="mb-10 border border-[#EEEEF4] rounded-md p-6">
        <div className="flex justify-between items-start mb-8">
          <div className="w-[120px]">
            {invoice.logo_url && (
              <img
                src={invoice.logo_url}
                alt="Logo"
                className="w-full object-cover"
              />
            )}
          </div>
          <div className="text-right">
            <h2 className="text-lg font-semibold mb-2">
              Invoice {invoice.invoice_number}
            </h2>
            <p className="text-sm text-[#363146] mb-4">
              Issued on {new Date(invoice.created_at).toLocaleDateString()}
            </p>
            <p className="text-sm font-medium">
              Due on{" "}
              {invoice.due_date
                ? new Date(invoice.due_date).toLocaleDateString()
                : "N/A"}
            </p>
          </div>
        </div>

        <div className="flex justify-between mb-8">
          <div>
            <h3 className="text-sm text-[#363146] mb-2">Bill From</h3>
            <p className="font-semibold mb-1 capitalize">{businessName}</p>
            {businessAddress && (
              <p className="text-sm text-[#514A68] whitespace-pre-wrap max-w-[200px] font-semibold">
                {businessAddress}
              </p>
            )}
          </div>
          <div className="text-right">
            <h3 className="text-sm text-[#363146] mb-2 text-start">To</h3>
            <p className="font-semibold mb-1 text-start">
              {invoice.client?.company_name}
            </p>
            <p className="text-sm text-[#514A68] whitespace-pre-wrap max-w-[200px] text-start font-semibold">
              {invoice.client?.billing_address || invoice.client?.email}
            </p>
          </div>
        </div>

        <div className="border border-[#EEEEF4] rounded-lg overflow-x-scroll mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#514A68] bg-[#F8FAFC]">
                <th className="px-4 py-3 text-center font-medium w-1/2">
                  Description
                </th>
                <th className="px-4 py-3 text-center font-medium">Qty</th>
                <th className="px-4 py-3 text-center font-medium">
                  Unit Price
                </th>
                <th className="px-4 py-3 text-center font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.line_items?.map((item, index) => (
                <tr
                  key={item.line_item_id}
                  className={index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
                  <td className="px-4 py-4 text-[#1D1A27] capitalize">
                    {item.description}
                  </td>
                  <td className="px-4 py-4 text-[#514A68] text-center">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-4 text-[#514A68] text-center">
                    <FormatCurrency
                      amount={Number(item.unit_amount.amount)}
                      code={invoice.currency}
                    />
                  </td>
                  <td className="px-4 py-4 text-[#1D1A27] font-medium text-center">
                    <FormatCurrency
                      amount={Number(item.total.amount)}
                      code={invoice.currency}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mb-6">
          <span className="font-bold">Total:</span>
          <span className="font-bold body">
            <FormatCurrency
              amount={Number(invoice.total.amount)}
              code={invoice.currency}
            />
          </span>
        </div>

        <Button variant="SECONDARY" color="WHITE" onClick={onDownload}>
          Download Invoice
        </Button>
      </div>

      {/* Payment Options Section */}
      {invoice.status !== "paid" && (
        <div className=" pt-8">
          <h3 className="font-semibold mb-2">Payment Options</h3>
          <p className="text-sm text-[#514A68] mb-6">
            Choose your preferred currency and payment method to proceed with
            the transaction.
          </p>

          <div className="space-y-6">
            {Object.entries(groupedOptions).map(([currency, options]) => (
              <div key={currency}>
                <h4 className="font-medium text-sm text-[#363146] mb-3 flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs">
                    {currency[0]}
                  </div>
                  {currency === "CAD"
                    ? "Canadian Dollars (CAD)"
                    : currency === "NGN"
                      ? "Nigerian Naira (NGN)"
                      : currency}
                </h4>
                <div className="space-y-3">
                  {options.map((opt) => (
                    <label
                      key={opt.payment_option_id}
                      className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedOptionId === opt.payment_option_id
                          ? "border-primary bg-primary/5"
                          : "border-[#EEEEF4] hover:border-gray-300"
                      }`}>
                      <div className="flex items-center gap-3">
                        <div className="text-gray-400">
                          {/* Method Icon Placeholder */}
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round">
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {opt.method === "bank_transfer"
                              ? "Bank Transfer"
                              : "Bank Card"}
                          </p>
                          <p className="text-xs text-[#514A68]">
                            Instant transfer, $0.10 fee
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="radio"
                          name="payment_option"
                          value={opt.payment_option_id}
                          checked={selectedOptionId === opt.payment_option_id}
                          onChange={() =>
                            setSelectedOptionId(opt.payment_option_id)
                          }
                          className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary focus:ring-2"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Button
              className="w-full"
              disabled={!selectedOptionId}
              onClick={() => onPay(selectedOptionId)}>
              Pay Invoice
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceSummary;
