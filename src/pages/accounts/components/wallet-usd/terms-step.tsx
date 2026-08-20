import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface TermsStepProps {
  currency: "USD" | "GBP" | "EUR";
  onBack: () => void;
  onAccept: () => void;
  onClose: () => void;
}

const CURRENCY_NAMES: Record<TermsStepProps["currency"], string> = {
  USD: "United States Dollars",
  GBP: "British Pounds",
  EUR: "Euros",
};

const TermsStep = ({ currency, onBack, onAccept, onClose }: TermsStepProps) => {
  const currencyName = CURRENCY_NAMES[currency];

  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">
          {currency} Wallet Terms
        </h2>
        <button
          onClick={onClose}
          type="button"
          aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="mx-6 mb-6 rounded-lg px-4 py-4 max-h-[320px] overflow-y-auto">
        <div className="space-y-4">
          <p className="body-sm text-(--color-text-body)">
            These {currency} Wallet Terms of Service (“Terms”) govern your use
            of the {currency} wallet, including services that allow you to
            receive, hold, and manage funds in {currencyName} (“{currency}”)
          </p>{" "}
          <p className="body-sm text-(--color-text-body)">
            By enabling your {currency} wallet, you agree to these Terms and any
            applicable fees, limits, policies, and requirements associated with
            the service.
          </p>
        </div>

        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          1. {currency} Wallet
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          Your {currency} wallet allows you to receive and hold {currency},
          subject to applicable eligibility requirements, transaction limits,
          and regulatory requirements. The {currency} wallet is a digital
          account feature and does not necessarily constitute a traditional bank
          account.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          2. Receiving and Holding {currency}
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          You may use your {currency} wallet to receive eligible {currency}{" "}
          payments and hold an available {currency} balance. Transactions may be
          subject to verification, processing times, limits, or restrictions. We
          may delay, reject, or reverse a transaction where required by law,
          regulation, our policies, or our service providers.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          3. Fees and Limits
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          Certain transactions or {currency} wallet services may be subject to
          fees and limits. Any applicable fees or limits will be communicated to
          you before or when the relevant transaction is completed.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          4. Verification and Compliance
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          To use your {currency} wallet, you may be required to provide
          information or documents to verify your identity and comply with
          applicable legal and regulatory requirements. We may restrict or
          suspend access to your {currency} wallet if required to meet these
          requirements or to protect you, us, or our services from fraud or
          unlawful activity.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          5. Your Responsibilities
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          You are responsible for: Providing accurate and up-to-date
          information. Keeping your account credentials secure. Using your{" "}
          {currency} wallet only for lawful purposes. Reviewing your
          transactions and reporting any unauthorized or incorrect activity
          promptly.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          6. Restrictions
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          You must not use your {currency} wallet for unlawful activities,
          fraud, money laundering, sanctions violations, or any activity
          prohibited by our policies or applicable law. We may suspend or
          restrict your {currency} wallet where we reasonably believe that these
          Terms or applicable laws have been violated.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          7. Changes to These Terms
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          We may update these Terms from time to time. Where required, we will
          notify you of material changes before they take effect. Your continued
          use of the {currency} wallet after the updated Terms become effective
          means you accept the changes.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          8. Closing Your {currency} Wallet
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          You may request to close your {currency} wallet, subject to any
          outstanding transactions, obligations, or legal requirements. We may
          also suspend or close your {currency} wallet where permitted or
          required by law or these Terms.
        </p>
        <p className="body-sm-semibold text-(--color-text-heading) mt-4">
          9. Contact Us
        </p>
        <p className="body-sm text-(--color-text-body) mt-2">
          If you have questions about your {currency} wallet or these Terms,
          please contact us through the support channels available in the app.
          By selecting “Accept and continue,” you confirm that you have reviewed
          and agree to these {currency} Wallet Terms of Service.
        </p>
      </div>

      <div className="flex items-center gap-4 px-6 pb-6">
        <Button
          color="WHITE"
          className="flex-1 border border-[#EEEEF4] text-(--color-text-body)"
          onClick={onBack}>
          Back
        </Button>
        <Button className="flex-1" onClick={onAccept}>
          Accept
        </Button>
      </div>
    </div>
  );
};

export default TermsStep;
