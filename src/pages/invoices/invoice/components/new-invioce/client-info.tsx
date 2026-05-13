import { useState } from "react";
import FormInput from "@/components/shared/form-input";
import FormSelect from "@/components/shared/form-select";
import LocationSelector from "@/components/shared/location-selector";
import { currencies } from "@/utils/constants/mock-data";
import { useInvoiceContext } from "@/context/InvoiceContext";

const clientOptions = [
  { value: "", label: "Select Client" },
  { value: "dunder_mifflin", label: "Dunder Mifflin" },
];

const mockClientDetails = {
  companyName: "Dunder Mifflin",
  email: "info@dundermifflin.com",
  currency: "CAD",
  billingAddress: "42 Snowbird Drive, Banff",
  city: "Banff",
  country: "Canada",
  stateRegion: "Alberta",
};

interface ClientInfoProps {
  nextStep: () => void;
  prevStep: () => void;
}

const ClientInfo = ({ nextStep, prevStep }: ClientInfoProps) => {
  const [selectedClient, setSelectedClient] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const { draft, updateDraft } = useInvoiceContext();

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClient(e.target.value);
    if (e.target.value === "dunder_mifflin") {
      setIsCreatingNew(false);
      updateDraft({
        clientName: mockClientDetails.companyName,
        clientEmail: mockClientDetails.email,
        clientAddress: mockClientDetails.billingAddress,
        clientLocation: {
          country: "CA",
          state: mockClientDetails.stateRegion,
          city: mockClientDetails.city,
        },
      });
    } else {
      updateDraft({
        clientName: "",
        clientEmail: "",
        clientAddress: "",
        clientLocation: { country: "", state: "", city: "" },
      });
    }
  };

  const handleNewClientClick = () => {
    setIsCreatingNew(true);
    setSelectedClient("");
    updateDraft({
      clientName: "",
      clientEmail: "",
      clientAddress: "",
      clientLocation: { country: "", state: "", city: "" },
      clientZipCode: "",
    });
  };

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Client Information
      </h2>

      <div className="space-y-6">
        <FormSelect
          label="Select Client"
          options={clientOptions}
          value={selectedClient}
          onChange={handleClientSelect}
        />

        {selectedClient === "dunder_mifflin" && !isCreatingNew && (
          <div className="bg-[#F7F8FF] rounded-lg p-6 grid grid-cols-2 gap-y-3 gap-x-8">
            <div>
              <p className="text-xs text-[#514A68] mb-1">Company Name</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {draft.clientName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Email</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {draft.clientEmail}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Currency</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {mockClientDetails.currency}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Billing Address</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {draft.clientAddress}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">City</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {draft.clientLocation.city}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">Country</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {mockClientDetails.country}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#514A68] mb-1">State/Region</p>
              <p className="text-sm font-medium text-[#1D1A27]">
                {draft.clientLocation.state}
              </p>
            </div>
          </div>
        )}

        <div>
          <button
            onClick={handleNewClientClick}
            className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
              isCreatingNew
                ? "border border-[#3C329D] text-[#3C329D] bg-white"
                : "bg-[#EEEEF4] text-[#363146] "
            }`}
          >
            New Client
          </button>
        </div>

        {isCreatingNew && (
          <div className="space-y-5">
            <FormInput 
              label="Company Name" 
              placeholder="Dunder Mifflin" 
              value={draft.clientName}
              onChange={(e) => updateDraft({ clientName: e.target.value })}
            />
            <FormInput
              label="Email"
              type="email"
              placeholder="info@dundermifflin.com"
              value={draft.clientEmail}
              onChange={(e) => updateDraft({ clientEmail: e.target.value })}
            />
            <FormSelect label="Currency" options={currencies} />
            <FormInput
              label="Billing Address"
              placeholder="42 Snowbird Drive, Banff"
              value={draft.clientAddress}
              onChange={(e) => updateDraft({ clientAddress: e.target.value })}
            />
            <LocationSelector
              value={draft.clientLocation}
              onChange={(loc) => updateDraft({ clientLocation: loc })}
            />
            <FormInput 
              label="ZIP Code" 
              placeholder="099023" 
              value={draft.clientZipCode}
              onChange={(e) => updateDraft({ clientZipCode: e.target.value })}
            />

            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                id="saveClient"
                className="w-4 h-4 rounded text-[#3C329D] focus:ring-[#3C329D] border-gray-300 cursor-pointer"
              />
              <label
                htmlFor="saveClient"
                className="text-sm font-medium text-[#1D1A27]"
              >
                Save Client details
              </label>
            </div>
          </div>
        )}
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

export default ClientInfo;
