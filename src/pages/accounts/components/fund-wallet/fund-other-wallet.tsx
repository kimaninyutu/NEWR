import { useState } from "react";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import {
  Bank,
  CardIcon,
  CloseIcon,
  CopyIcon,
  SpinnerIcon,
} from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import SuccessModal from "@/components/shared/success-modal";
import { fakeCardFundingApi } from "@/data/card-funding-fake-data";
import type { WalletData } from "@/utils/lib/types/wallet.types";

type Step = "method" | "bank_transfer" | "card_form" | "processing" | "success";
type FundingMethod = "bank_transfer" | "card";

const FundingOption = ({
  icon,
  label,
  selected,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={`w-full flex items-center justify-between gap-3 px-4 py-5 rounded border transition-colors cursor-pointer ${
      selected ? "border-[#3C329D]" : "border-[#EEEEF4] hover:border-[#DFDFEA]"
    }`}>
    <span className="flex items-center gap-3 text-sm font-medium text-[#363146]">
      {icon}
      {label}
    </span>
    <span
      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
        selected ? "bg-[#3C329D]" : "bg-[#94A3B8]"
      }`}>
      {selected ? (
        <span className="w-2 h-2 rounded-full bg-white" />
      ) : (
        <span className="w-2 h-2 rounded-full bg-white" />
      )}
    </span>
  </button>
);

const FundOtherWallet = ({ data }: { data: WalletData }) => {
  const { closeModal } = useModal();
  const { showError, showSuccess } = useToast();

  const hasBankDetails = Boolean(data.account_number && data.bank_name);

  const [step, setStep] = useState<Step>("method");
  const [method, setMethod] = useState<FundingMethod>(
    hasBankDetails ? "bank_transfer" : "card",
  );

  const [amount, setAmount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
    setCardNumber(digits.replace(/(.{4})/g, "$1-").replace(/-$/, ""));
    setErrors((prev) => ({ ...prev, card_number: "" }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    setExpiry(
      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits,
    );
    setErrors((prev) => ({ ...prev, expiry: "" }));
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCvc(e.target.value.replace(/\D/g, "").slice(0, 3));
    setErrors((prev) => ({ ...prev, cvc: "" }));
  };

  const validateCardForm = () => {
    const newErrors: Record<string, string> = {};

    if (!amount.trim()) newErrors.amount = "Amount is required";

    const cardDigits = cardNumber.replace(/\D/g, "");
    if (!cardDigits) newErrors.card_number = "Card number is required";
    else if (cardDigits.length < 12)
      newErrors.card_number = "Card number is incomplete";

    const name = cardHolderName.trim();
    if (!name) newErrors.card_holder_name = "Card holder name is required";
    else if (name.split(/\s+/).length < 2)
      newErrors.card_holder_name = "Enter first and last name";

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry))
      newErrors.expiry = "Enter a valid expiry date (MM/YY)";
    if (!/^\d{3}$/.test(cvc)) newErrors.cvc = "CVC must be exactly 3 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCopyAccountNumber = async () => {
    if (!data.account_number) return;
    await navigator.clipboard.writeText(data.account_number);
    showSuccess("Account number copied.");
  };

  const handleSendCard = async () => {
    if (!validateCardForm()) return;
    setSubmitting(true);
    setStep("processing");
    try {
      await fakeCardFundingApi.initiateFunding({
        currency: data.currency,
        amount,
        card_number: cardNumber.replace(/-/g, ""),
        card_holder_name: cardHolderName.trim(),
        expiry,
        cvc,
      });
      setStep("success");
    } catch (err) {
      showError(
        getErrorMessage(err) || "Something went wrong. Please try again.",
      );
      setStep("card_form");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "success") {
    return (
      <SuccessModal
        isOpen
        title="Transaction Submitted"
        message="Your transaction has been received and is being processed. You don't need to do anything else. We'll notify you once it's complete."
        buttonText="Done"
        onClose={closeModal}
      />
    );
  }

  if (step === "processing") {
    return (
      <div className="bg-white rounded w-[380px] p-6">
        <h2 className="h6 text-(--color-text-heading) mb-8">Processing</h2>
        <div className="flex justify-center my-8">
          <div className="w-20 h-20 rounded-full border-4 border-[#EAEAF2] border-t-[#3C329D] animate-spin" />
        </div>
        <p className="body-xs text-(--color-text-body) text-center">
          Validating your card details with your bank. This may take a few
          moments.
        </p>
      </div>
    );
  }

  if (step === "bank_transfer") {
    return (
      <div className="bg-white rounded w-[380px] p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="h6 text-(--color-text-heading)">Fund Wallet</h2>
          <button
            type="button"
            onClick={closeModal}
            className="p-1 -mr-1 mt-0.5 cursor-pointer">
            <CloseIcon />
          </button>
        </div>
        <p className="body-xs text-(--color-text-caption) mb-6">
          Deposit with Bank Transfer
        </p>

        <p className="body-xs text-(--color-text-body) mb-4">
          Send a bank transfer from your bank to the account details provided
          below:
        </p>

        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="flex items-center gap-2  font-medium text-(--color-text-heading)">
              {data.account_number}
              <button
                type="button"
                onClick={handleCopyAccountNumber}
                className="cursor-pointer text-(--color-text-caption)">
                <CopyIcon />
              </button>
            </p>
            <p className="text-xs text-(--color-text-heading) mt-0.5">
              Account Number
            </p>
          </div>
          <div className="text-right">
            <p className="flex items-center gap-2  font-medium text-(--color-text-heading)">
              {data.account_name}
            </p>
            <p className="text-xs text-(--color-text-heading) mt-0.5">
              Account Name
            </p>
          </div>
        </div>

        <div className="mb-6">
          <p className="flex items-center gap-2  font-medium text-(--color-text-heading)">
            {data.bank_name}
          </p>
          <p className="text-xs text-(--color-text-heading) mt-0.5">Bank</p>
        </div>

        <div className="border border-(--color-error) rounded p-3 mb-6">
          <p className="body-xs text-(--color-text-error)">
            Please ensure you copy the account details correctly to ensure
            transfer reflects in your wallet
          </p>
        </div>

        <p className="body-xs text-(--color-text-body) mb-6">
          Already sent the payment? Please allow some time for it to appear in
          your account. If it&rsquo;s not reflected after 2 hours, contact
          support.
        </p>

        <Button className="w-full" onClick={closeModal}>
          Okay
        </Button>
      </div>
    );
  }

  if (step === "card_form") {
    return (
      <div className="bg-white rounded w-[380px] p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="h6 text-(--color-text-heading)">
            Fund {data.currency} Wallet
          </h2>
          <button
            type="button"
            onClick={closeModal}
            className="p-1 -mr-1 mt-0.5 cursor-pointer">
            <CloseIcon />
          </button>
        </div>
        <p className="body-xs text-(--color-text-caption) mb-6">
          Deposit with Bank card
        </p>
        <p className="body-xs text-(--color-text-body) mb-4">
          Enter your card details to proceed
        </p>

        <div className="space-y-4">
          <Input
            name="amount"
            label="Amount"
            amount
            placeholder="0.00"
            icon={
              <span className="body-xs font-medium text-gray-500">
                {data.currency}
              </span>
            }
            iconClassName="left-3"
            className="pl-14"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setErrors((prev) => ({ ...prev, amount: "" }));
            }}
            errorMessage={errors.amount}
          />
          <Input
            label="Card Number"
            name="card_number"
            placeholder="5555-5555-5555-5555"
            value={cardNumber}
            onChange={handleCardNumberChange}
            autoComplete="cc-number"
            inputMode="numeric"
            errorMessage={errors.card_number}
          />
          <Input
            label="Card Holder Name"
            name="card_holder_name"
            placeholder="John Doe"
            value={cardHolderName}
            onChange={(e) => {
              setCardHolderName(e.target.value);
              setErrors((prev) => ({ ...prev, card_holder_name: "" }));
            }}
            autoComplete="cc-name"
            errorMessage={errors.card_holder_name}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry Date"
              name="expiry"
              placeholder="05/26"
              value={expiry}
              onChange={handleExpiryChange}
              autoComplete="cc-exp"
              inputMode="numeric"
              errorMessage={errors.expiry}
            />
            <Input
              label="CVC"
              name="cvc"
              placeholder="652"
              value={cvc}
              onChange={handleCvcChange}
              autoComplete="cc-csc"
              inputMode="numeric"
              errorMessage={errors.cvc}
            />
          </div>
        </div>

        <div className="flex gap-3 pt-6">
          <Button color="WHITE" className="flex-1" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={handleSendCard}
            disabled={submitting}>
            {submitting ? (
              <SpinnerIcon className="h-4 w-4 text-white" />
            ) : (
              "Send"
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">
          Fund {data.currency} Wallet
        </h2>
        <button
          type="button"
          onClick={closeModal}
          className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Securely add funds to your {data.currency} balance.
      </p>

      <div className="flex items-center justify-center w-[166px] mx-auto my-5">
        <img src="/assets/wallet-icon.svg" className="w-full" alt="" />
      </div>

      <p className="body-xs font-semibold text-(--color-text-heading) mb-3">
        Select a funding method
      </p>

      <div className="space-y-3">
        {hasBankDetails && (
          <FundingOption
            icon={<Bank />}
            label="Bank Transfer"
            selected={method === "bank_transfer"}
            onSelect={() => setMethod("bank_transfer")}
          />
        )}
        <FundingOption
          icon={<CardIcon />}
          label="Bank Card"
          selected={method === "card"}
          onSelect={() => setMethod("card")}
        />
      </div>

      <div className="flex gap-3 pt-6">
        <Button color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button
          className="flex-1"
          onClick={() =>
            setStep(method === "bank_transfer" ? "bank_transfer" : "card_form")
          }>
          Continue
        </Button>
      </div>
    </div>
  );
};

export default FundOtherWallet;
