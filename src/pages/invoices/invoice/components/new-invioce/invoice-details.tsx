import FormInput from "@/components/shared/form-input";
import FormSelect from "@/components/shared/form-select";
import { currencies } from "@/utils/constants/mock-data";
import { useInvoiceContext } from "@/context/InvoiceContext";

const reminderOptions = [{ value: "none", label: "No reminder" }];

interface InvoiceDetailsProps {
  nextStep: () => void;
  prevStep: () => void;
}

const InvoiceDetails = ({ nextStep, prevStep }: InvoiceDetailsProps) => {
  const { draft, updateDraft } = useInvoiceContext();

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Invoice Details
      </h2>

      <div className="space-y-5">
        <FormInput 
          label="Invoice Number" 
          placeholder="INV-2026-001" 
          value={draft.invoiceNumber}
          onChange={(e) => updateDraft({ invoiceNumber: e.target.value })}
        />
        <FormInput 
          label="Invoice Title" 
          placeholder="Web Development" 
          value={draft.invoiceTitle}
          onChange={(e) => updateDraft({ invoiceTitle: e.target.value })}
        />
        <FormSelect 
          label="Currency" 
          options={currencies} 
          value={draft.currency}
          onChange={(e) => updateDraft({ currency: e.target.value })}
        />
        <FormInput
          type="date"
          label="Due Date"
          placeholder="20/04/2026"
          value={draft.dueDate}
          onChange={(e) => updateDraft({ dueDate: e.target.value })}
          // icon={<CalendarIcon />}
        />
        <FormSelect 
          label="Reminder" 
          options={reminderOptions} 
          value={draft.reminder}
          onChange={(e) => updateDraft({ reminder: e.target.value })}
        />
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button
          className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm"
          onClick={prevStep}
        >
          Back
        </button>
        <button
          className="flex-1 py-2.5 rounded font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm"
          onClick={nextStep}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default InvoiceDetails;
