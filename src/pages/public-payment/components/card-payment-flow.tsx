import { useState, useEffect } from "react";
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
  const [timeLeft, setTimeLeft] = useState(10 * 60); // 10 mins mockup
  const [formData, setFormData] = useState({
    card_number: "",
    card_holder_name: "",
    expiry: "",
    cvc: "",
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "card_number") {
      const digits = value.replace(/\D/g, "").slice(0, 16);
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

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    onConfirm({
      ...formData,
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
          Note: Your exchange rate is reserved for {formatTime(timeLeft)}{" "}
          minutes. If the quote expires before payment is completed, the
          exchange rate will update automatically and payment will continue at
          the new rate.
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
            required
          />
          <Input
            label="Card Holder Name"
            name="card_holder_name"
            placeholder="John Doe"
            value={formData.card_holder_name}
            onChange={handleChange}
            autoComplete="cc-name"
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
