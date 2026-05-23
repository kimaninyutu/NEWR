import { useState } from "react";
import InvoiceTemplateOne from "../invoice-templates/invoice-template-one";
import Loading from "@/components/shared/loading";
import SuccessModal from "@/components/shared/success-modal";
import { useInvoiceContext } from "@/utils/context/InvoiceContext";

interface ReviewInvoiceProps {
  prevStep: () => void;
  nextStep?: () => void;
}

const ReviewInvoice = ({ prevStep, nextStep }: ReviewInvoiceProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { draft, submitInvoice } = useInvoiceContext();

  const handleSendInvoice = () => {
    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);
      submitInvoice();
    }, 2000);
  };

  const previewData = {
    invoiceNumber: draft.invoiceNumber,
    issueDate: draft.issueDate || new Date().toLocaleDateString(),
    dueDate: draft.dueDate,
    billedTo: {
      name: draft.clientName,
      address: draft.clientAddress,
      location: `${draft.clientLocation.city}, ${draft.clientLocation.state}, ${draft.clientLocation.country}`,
    },
    items: draft.items,
    subtotal: draft.subtotal,
    tax: draft.tax,
    discount: draft.discount,
    total: draft.total,
    logo: "/assets/kaoun-logo.png",
    companyName: draft.businessName,
    notes: draft.notes,
  };

  return (
    <>
      <div className="w-full pb-10">
        <div className="border border-[#EEEEF4] rounded-lg overflow-x-auto bg-white mb-10">
          <InvoiceTemplateOne data={previewData} />
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={prevStep}
            className="flex-1 py-3.5 rounded bg-[#EEEEF4] text-[#363146] font-semibold text-[14px] hover:bg-[#e2e2e8] transition-colors">
            Back
          </button>
          <button
            onClick={handleSendInvoice}
            className="flex-1 py-3.5 rounded bg-[#3C329D] text-white font-semibold text-[14px] hover:bg-[#342a8d] transition-colors">
            Send Invoice
          </button>
        </div>
      </div>

      {isSubmitting && (
        <Loading
          message={`Sending invoice mail to ${draft.clientName || "Client"}`}
        />
      )}

      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl w-[400px] p-2 shadow-xl">
            <SuccessModal
              isOpen={showSuccess}
              message={`Your invoice has been successfully sent to ${draft.clientName || "Client"}.`}
              title="Invoice sent"
              onClose={() => {
                setShowSuccess(false);
                if (nextStep) nextStep();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ReviewInvoice;
