import { useState } from "react";
import FormInput from "@/components/shared/form-input";
import { TrashIcon } from "@/components/shared/icons";
import PaymentMethodModal, { paymentOptions } from "./payment-method-modal";
import Toggle from "@/components/shared/toggle";
import { useInvoiceContext } from "@/utils/context/InvoiceContext";

interface ServiceDetailsProps {
  nextStep: () => void;
  prevStep: () => void;
}

const ServiceDetails = ({ nextStep, prevStep }: ServiceDetailsProps) => {
  const { draft, updateDraft } = useInvoiceContext();
  const items = draft.items;

  const [draftItem, setDraftItem] = useState({
    description: "",
    qty: "",
    unitPrice: "",
  });

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    string | null
  >(null);
  const [clientPaysFee, setClientPaysFee] = useState(false);

  const draftQty = parseFloat(draftItem.qty) || 0;
  const draftUnitPrice = parseFloat(draftItem.unitPrice) || 0;
  const draftTotal = draftQty * draftUnitPrice;

  const handleAddLineItem = () => {
    if (!draftItem.description || draftQty <= 0 || draftUnitPrice <= 0) return;

    const newItem = {
      id: Date.now().toString(),
      description: draftItem.description,
      quantity: draftQty,
      unitPrice: draftUnitPrice,
      total: draftTotal,
    };

    updateDraft({ items: [...items, newItem] });
    setDraftItem({ description: "", qty: "", unitPrice: "" });
  };

  const handleCancelDraft = () => {
    setDraftItem({ description: "", qty: "", unitPrice: "" });
  };

  const handleDeleteItem = (id: string) => {
    updateDraft({ items: items.filter((item) => item.id !== id) });
  };

  // Calculations for summary
  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const tax = draft.tax || 0;
  const discount = draft.discount || 0;

  const transactionFeeRate = 0.05; // 5% mock fee
  const transactionFee = clientPaysFee ? subtotal * transactionFeeRate : 0;

  const total = subtotal + transactionFee + tax - discount;

  const amountYouReceive =
    subtotal - (clientPaysFee ? 0 : subtotal * transactionFeeRate);

  const selectedOption = paymentOptions.find(
    (opt) => opt.id === selectedPaymentMethod,
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: draft.currency === "USD" ? "USD" : "USD", // Simplified, since draft.currency might be other formats
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleNextStep = () => {
    updateDraft({ subtotal, tax, discount, total });
    nextStep();
  };

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Service Details
      </h2>

      {/* Line Items */}
      <div className="mb-8">
        <div className="border border-[#E5E7EB] rounded-lg bg-[#FBFBFB] py-2">
          {/* Header */}
          <div className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 px-4 py-2 place-items-center">
            <p className="text-sm font-semibold text-[#363146]">Description</p>
            <p className="text-sm font-semibold text-[#363146] text-center">
              Qty
            </p>
            <p className="text-sm font-semibold text-[#363146] text-center">
              Unit Price
            </p>
            <p className="text-sm font-semibold text-[#363146] text-center">
              Total
            </p>
            <div></div>
          </div>

          {/* Items */}
          <div className="flex flex-col">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 items-center px-4 py-2">
                <p className="text-sm text-[#363146]">{item.description}</p>
                <p className="text-sm text-[#363146] text-center">
                  {item.quantity}
                </p>
                <p className="text-sm text-[#363146] text-center">
                  {formatCurrency(item.unitPrice)}
                </p>
                <p className="text-sm text-[#363146] text-center">
                  {formatCurrency(item.total)}
                </p>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#FFE5E5] transition-colors">
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>

          {/* Input Row */}
          <div className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 items-center px-4 py-2 mt-2">
            <input
              type="text"
              placeholder="Item description"
              value={draftItem.description}
              onChange={(e) =>
                setDraftItem({ ...draftItem, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#363146] placeholder:text-[#64748B] focus:outline-none focus:border-[#3C329D] bg-white"
            />
            <input
              type="number"
              value={draftItem.qty}
              onChange={(e) =>
                setDraftItem({ ...draftItem, qty: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#363146] focus:outline-none focus:border-[#3C329D] text-center bg-white"
            />
            <input
              type="number"
              placeholder="0.00"
              value={draftItem.unitPrice}
              onChange={(e) =>
                setDraftItem({ ...draftItem, unitPrice: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#363146] placeholder:text-[#64748B] focus:outline-none focus:border-[#3C329D] text-center bg-white"
            />
            <input
              type="text"
              placeholder="0.00"
              readOnly
              value={draftTotal > 0 ? draftTotal.toFixed(2) : ""}
              className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#64748B] bg-white focus:outline-none text-center"
            />
            <button
              onClick={handleCancelDraft}
              className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#FFE5E5] transition-colors">
              <TrashIcon />
            </button>
          </div>
        </div>

        <button
          onClick={handleAddLineItem}
          className="mt-4 px-4 py-2 rounded-lg text-sm font-semibold transition-colors bg-[#EEEEF4] text-[#363146] hover:bg-[#E5E7EB]">
          Add Line Item
        </button>
      </div>

      {/* Additional Notes */}
      <div className="mb-8">
        <label className="block text-sm font-semibold text-[#363146] mb-1.5">
          Additional Notes (Optional)
        </label>
        <textarea
          placeholder="Placeholder"
          value={draft.notes}
          onChange={(e) => updateDraft({ notes: e.target.value })}
          className="w-full px-3 py-3 border border-[#E5E7EB] rounded text-sm text-[#363146] placeholder:text-[#64748B] focus:outline-none focus:border-[#3C329D] min-h-[100px] resize-y"></textarea>
        <p className="text-xs text-[#64748B] text-right mt-1">
          {draft.notes.length}/100
        </p>
      </div>

      {/* Payment Method */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#363146]">
              Payment Method
            </h3>
            <p className="text-sm text-[#64748B] mt-0.5">
              Choose how Dunder Mifflin can pay
            </p>
          </div>
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#EEEEF4] text-[#363146] text-sm font-semibold hover:bg-[#E5E7EB] transition-colors">
            {selectedPaymentMethod ? "Change Method" : "Add Payment Method"}
          </button>
        </div>

        {selectedOption && (
          <div className="mt-4 flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg bg-white">
            <div className="flex items-center gap-4">
              <div className="text-[#3C329D]">{selectedOption.icon}</div>
              <div>
                <p className="text-sm font-semibold text-[#1D1A27]">
                  {selectedOption.title}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {selectedOption.description}
                </p>
              </div>
            </div>
            <div className="w-4 h-4 rounded-full border border-[#3C329D] flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#3C329D]" />
            </div>
          </div>
        )}
      </div>

      {/* Amount Summary */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-[#363146] mb-4">
          Amount Summary
        </h3>
        <div className="space-y-4">
          <FormInput
            label="Tax Rate %"
            placeholder="0"
            type="number"
            value={draft.tax}
            onChange={(e) =>
              updateDraft({ tax: parseFloat(e.target.value) || 0 })
            }
          />
          <FormInput
            label="Discount %"
            placeholder="0"
            type="number"
            value={draft.discount}
            onChange={(e) =>
              updateDraft({ discount: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
      </div>

      {/* Client Pays Fee */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#1D1A27]">
            Client Pays Transaction fee
          </h3>
          <Toggle checked={clientPaysFee} onChange={setClientPaysFee} />
        </div>
        <div className="bg-[#FBFBFB] rounded border border-[#E5E7EB] p-4 flex items-center justify-between text-sm">
          <span className="text-[#64748B] font-medium">
            Transaction fee: 5%
          </span>
          <span className="text-[#64748B] font-medium">
            Client pays: {formatCurrency(total)}
          </span>
          <span className="text-[#64748B] font-medium">
            You receive: {formatCurrency(amountYouReceive)}
          </span>
        </div>
      </div>

      {/* Totals */}
      <div className="mb-8 pt-6 border-t border-[#E5E7EB] space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Subtotal</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Transaction Fee</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(transactionFee)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Tax(0%)</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(tax)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Discount (0%)</span>
          <span className="text-[#363146] font-medium">
            -{formatCurrency(discount)}
          </span>
        </div>

        <div className="h-[1px] w-full bg-[#E5E7EB] my-4"></div>

        <div className="flex items-center justify-between">
          <span className="text-base text-[#1D1A27] font-semibold">Total</span>
          <span className="text-base text-[#1D1A27] font-semibold">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm"
          onClick={prevStep}>
          Back
        </button>
        <button
          className="flex-1 py-2.5 rounded-lg font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm"
          onClick={handleNextStep}>
          Continue
        </button>
      </div>

      <PaymentMethodModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSelect={setSelectedPaymentMethod}
        selectedMethod={selectedPaymentMethod}
      />
    </div>
  );
};

export default ServiceDetails;
