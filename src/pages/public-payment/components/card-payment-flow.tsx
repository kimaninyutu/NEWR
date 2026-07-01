import { useState } from "react";
import type { PaymentOption } from "@/utils/lib/types/public-payment.types";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import Input from "@/components/shared/form/input";

interface CardPaymentFlowProps {
  paymentOption: PaymentOption;
  invoiceNumber: string;
  onConfirm: (data: {
    card_number: string;
    card_holder_name: string;
    expiry: string;
    cvc: string;
  }) => void;
  isConfirming: boolean;
  invoiceAmount: number;
  invoiceCurrency: string;
}

const CardPaymentFlow = ({
  invoiceNumber,
  onConfirm,
  isConfirming,
  invoiceAmount,
  invoiceCurrency,
}: CardPaymentFlowProps) => {
  const [formData, setFormData] = useState({
    card_number: "",
    card_holder_name: "",
    expiry: "",
    cvc: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "card_number") {
      const digits = value.replace(/\D/g, "").slice(0, 19);
      const formatted = digits.replace(/(.{4})/g, "$1-").replace(/-$/, "");
      setFormData({ ...formData, card_number: formatted });
      return;
    }

    if (name === "expiry") {
      const digits = value.replace(/\D/g, "").slice(0, 4);
      const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      setFormData({ ...formData, expiry: formatted });
      return;
    }

    if (name === "cvc") {
      setFormData({ ...formData, cvc: value.replace(/\D/g, "").slice(0, 3) });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    const cardDigits = formData.card_number.replace(/\D/g, "");
    if (!cardDigits) {
      newErrors.card_number = "Card number is required";
    } else if (cardDigits.length < 12) {
      newErrors.card_number = "Card number is incomplete";
    }

    const name = formData.card_holder_name.trim();
    if (!name) {
      newErrors.card_holder_name = "Card holder name is required";
    } else if (name.split(/\s+/).length < 2) {
      newErrors.card_holder_name = "Enter first and last name";
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.expiry)) {
      newErrors.expiry = "Enter a valid expiry date (MM/YY)";
    }

    if (!/^\d{3}$/.test(formData.cvc)) {
      newErrors.cvc = "CVC must be exactly 3 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onConfirm({
      ...formData,
      card_holder_name: formData.card_holder_name.trim(),
      card_number: formData.card_number.replace(/-/g, ""),
    });
  };

  return (
    <div className="text-[#1D1A27]">
      <h2 className="text-center font-semibold text-lg mb-8">Pay Invoice</h2>
      <h3 className="font-semibold text-center mb-6">
        Invoice {invoiceNumber}
      </h3>

      <div className="space-y-4 text-sm mb-6 border-y py-2 border-[#EEEEF4]">
        <div className="flex justify-between py-2">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Invoice Amount
          </span>
          <span className="font-semibold text-end text-[#363146] text-sm">
            <FormatCurrency amount={invoiceAmount} code={invoiceCurrency} />
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Amount to Transfer
          </span>
          <span className="font-semibold text-end text-[#363146] text-sm">
            <FormatCurrency amount={invoiceAmount} code={invoiceCurrency} />
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            FX Rate
          </span>
          <span className="font-semibold text-end text-[#363146] text-sm">
            1 {invoiceCurrency} = 1 {invoiceCurrency}
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-sm text-(--color-text-body) font-medium text-start">
            Reference
          </span>
          <span className="font-semibold text-end text-[#363146] text-sm">
            Card Payment
          </span>
        </div>
      </div>

      <div className="bg-[#FFF4E5]  text-[#514A68] p-4 rounded flex items-center gap-3 mb-8 text-sm">
        <svg
          className="w-5 h-5 flex-shrink-0 mt-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#DA6D1F"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <p>
          Note: Your exchange rate will be quoted when you confirm payment and
          is reserved for 15 minutes. If the quote expires before payment is
          completed, the exchange rate will update automatically and payment
          will continue at the new rate.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-[#EEEEF4] rounded-lg p-6 mb-8">
        <p className="text-sm mb-4">Enter your card details to proceed</p>

        <div className="space-y-4">
          <Input
            label="Card Number"
            name="card_number"
            placeholder="5555-5555-5555-5555"
            value={formData.card_number}
            onChange={handleChange}
            autoComplete="cc-number"
            inputMode="numeric"
            errorMessage={errors.card_number || undefined}
            required
          />
          <Input
            label="Card Holder Name"
            name="card_holder_name"
            placeholder="John Doe"
            value={formData.card_holder_name}
            onChange={handleChange}
            autoComplete="cc-name"
            errorMessage={errors.card_holder_name || undefined}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry Date"
              name="expiry"
              placeholder="MM/YY"
              value={formData.expiry}
              onChange={handleChange}
              autoComplete="cc-exp"
              inputMode="numeric"
              errorMessage={errors.expiry || undefined}
              required
            />
            <Input
              label="CVC"
              name="cvc"
              placeholder="123"
              value={formData.cvc}
              onChange={handleChange}
              autoComplete="cc-csc"
              inputMode="numeric"
              errorMessage={errors.cvc || undefined}
              required
            />
          </div>
        </div>
      </form>

      <Button
        type="submit"
        className="w-full"
        onClick={handleSubmit}
        disabled={isConfirming}>
        Confirm Payment
      </Button>
    </div>
  );
};

export default CardPaymentFlow;
