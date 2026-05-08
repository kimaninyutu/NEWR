import FormInput from "@/components/shared/form-input";
import FormSelect from "@/components/shared/form-select";

const currencyOptions = [{ value: "USD", label: "$ USD" }];
const reminderOptions = [{ value: "none", label: "No reminder" }];

interface InvoiceDetailsProps {
  nextStep: () => void;
  prevStep: () => void;
}

const InvoiceDetails = ({ nextStep, prevStep }: InvoiceDetailsProps) => {
  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Invoice Details
      </h2>

      <div className="space-y-5">
        <FormInput label="Invoice Number" placeholder="INV-2026-001" />
        <FormInput label="Invoice Title" placeholder="Web Development" />
        <FormSelect label="Currency" options={currencyOptions} />
        <FormInput
          type="date"
          label="Due Date"
          placeholder="20/04/2026"
          // icon={<CalendarIcon />}
        />
        <FormSelect label="Reminder" options={reminderOptions} />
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
