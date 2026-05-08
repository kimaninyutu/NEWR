import { UploadIcon } from "../../../../../components/shared/icons";
import FormInput from "../../../../../components/shared/form-input";
import FormSelect from "../../../../../components/shared/form-select";
import { useNavigate } from "react-router";

const countryOptions = [
  { value: "CA", label: "Canada" },
  { value: "US", label: "United States" },
  { value: "UK", label: "United Kingdom" },
  { value: "NGN", label: "Nigeria" },
];
const cityOptions = [{ value: "toronto", label: "Toronto" }];
const stateOptions = [
  { value: "ON", label: "Ontario" },
  { value: "AB", label: "Alberta" },
  { value: "BC", label: "British Columbia" },
  { value: "QC", label: "Quebec" },
];

const BusinessInfo = ({ nextStep }: { nextStep: () => void }) => {
  const navigate = useNavigate();
  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Business Information
      </h2>

      <div className="space-y-5">
        <FormInput label="Company Name" placeholder="Rolla Business" />
        <FormInput label="Email" type="email" placeholder="info@rolla.com" />
        <FormInput
          label="Billing Address"
          placeholder="123 Maple Leaf Street, Toronto, ON"
        />
        <FormSelect label="Country" options={countryOptions} />
        <FormSelect label="City" options={cityOptions} />
        <FormSelect label="State/Region" options={stateOptions} />
        <FormInput label="ZIP Code" placeholder="1121105" />

        <div>
          <label className="block text-sm font-semibold text-[#363146] mb-1.5">
            Company Logo
          </label>
          <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
            <UploadIcon />
            <p className="text-sm font-medium text-[#1D1A27] mt-3 mb-1">
              Click to upload
            </p>
            <p className="text-xs text-[#8B83A4]">JPG, PNG or JPEG (max 5MB)</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button
          className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm"
          onClick={() => navigate("/invoices")}
        >
          Cancel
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

export default BusinessInfo;
