import { useState } from "react";
import FormInput from "@/components/shared/form-input";
import FormSelect from "@/components/shared/form-select";
import LocationSelector from "@/components/shared/location-selector";
import { CloseIcon } from "@/components/shared/icons";
import { currencies } from "@/utils/constants/mock-data";

export interface ClientFormData {
  companyName: string;
  email: string;
  currency: string;
  billingAddress: string;
  country: string;
  countryName: string;
  state: string;
  stateName: string;
  city: string;
  zip: string;
}

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (clientData: ClientFormData) => void;
}

export const AddClientModal = ({
  isOpen,
  onClose,
  onSave,
}: AddClientModalProps) => {
  const [formData, setFormData] = useState<ClientFormData>({
    companyName: "",
    email: "",
    currency: "CAD",
    billingAddress: "",
    country: "",
    countryName: "",
    state: "",
    stateName: "",
    city: "",
    zip: "",
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="bg-white rounded-lg w-[450px] flex flex-col max-h-[90vh] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-[#1D1A27]">Add Client</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1"
          >
            <CloseIcon color="currentColor" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4 space-y-4">
          <FormInput
            label="Company Name"
            placeholder="Dunder Mifflin"
            value={formData.companyName}
            onChange={(e) =>
              setFormData({ ...formData, companyName: e.target.value })
            }
          />
          <FormInput
            label="Email"
            placeholder="info@dundermifflin.com"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
          <FormSelect
            label="Currency"
            options={currencies}
            value={formData.currency}
            onChange={(e) =>
              setFormData({ ...formData, currency: e.target.value })
            }
          />
          <FormInput
            label="Billing Address"
            placeholder="42 Snowbird Drive, Banff"
            value={formData.billingAddress}
            onChange={(e) =>
              setFormData({ ...formData, billingAddress: e.target.value })
            }
          />
          <LocationSelector
            value={{
              country: formData.country,
              state: formData.state,
              city: formData.city,
            }}
            onChange={(loc) =>
              setFormData({
                ...formData,
                country: loc.country,
                countryName: loc.countryName,
                state: loc.state,
                stateName: loc.stateName,
                city: loc.city,
              })
            }
          />
          <FormInput
            label="ZIP Code"
            placeholder="T1L 1A1"
            value={formData.zip}
            onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
          />
        </div>

        <div className="flex items-center gap-4 px-6 py-5 border-t border-gray-100 mt-auto">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(formData)}
            className="flex-1 py-2.5 rounded-lg font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
