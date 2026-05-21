import { useState } from "react";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { useLocation } from "@/hooks/use-location";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";
import { PlusIcon, TrashIcon } from "@/components/shared/icons";
import type { BusinessOwnerType } from "@/utils/lib/form-validation/kyb-validation";

interface BusinessOwnersFormProps {
  owners: BusinessOwnerType[];
  setOwners: (owners: BusinessOwnerType[]) => void;
  errors: Record<string, string>;
}

const documents = [
  { value: "driversLicence", label: "Drivers Licence" },
  { value: "passport", label: "Passport" },
  { value: "nin", label: "NIN" },
];

const BusinessOwnersForm = ({
  owners,
  setOwners,
  errors,
}: BusinessOwnersFormProps) => {
  const { countries } = useLocation();
  const [isAdding, setIsAdding] = useState(owners.length === 0);
  const [tempOwner, setTempOwner] = useState<BusinessOwnerType>({
    firstName: "",
    lastName: "",
    ownershipPercentage: "",
    email: "",
    businessPhoneNumber: "",
    dob: "",
    nationality: "",
    documentType: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setTempOwner({ ...tempOwner, [name]: value });
  };

  const saveOwner = () => {
    if (tempOwner.firstName && tempOwner.lastName && tempOwner.email) {
      setOwners([...owners, tempOwner]);
      setTempOwner({
        firstName: "",
        lastName: "",
        ownershipPercentage: "",
        email: "",
        businessPhoneNumber: "",
        dob: "",
        nationality: "",
        documentType: "",
      });
      setIsAdding(false);
    }
  };

  const removeOwner = (index: number) => {
    const newOwners = owners.filter((_, i) => i !== index);
    setOwners(newOwners);
    if (newOwners.length === 0) setIsAdding(true);
  };

  return (
    <div className="mb-8 space-y-6">
      {/* List of added owners */}
      <div className="space-y-4">
        {owners.map((owner, index) => (
          <div
            key={index}
            className="p-8 h-[124px]  rounded bg-[#F7F8FF] flex items-center justify-between ">
            <div className="flex flex-col space-y-1">
              <span className="body-md-medium text-[#1D1A27]">
                {owner.firstName} {owner.lastName}
              </span>
              <span className="text-sm text-[#514A68]">
                {owner.ownershipPercentage}% Ownership 
              </span>
              <span className="text-sm text-[#514A68]">
               {owner.email}
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeOwner(index)}
              className="text-red-500 hover:text-red-700 transition-colors p-2">
              <TrashIcon />
            </button>
          </div>
        ))}
      </div>

      {/* Add Owner Form Card */}
      {isAdding ? (
        <div className="space-y-6 ">
          <h2 className="body-md-semibold text-[#1D1A27]">
            {owners.length === 0
              ? "Primary Owner Details"
              : "Additional Owner Details"}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              name="firstName"
              placeholder="Enter First Name"
              value={tempOwner.firstName}
              onChange={handleInputChange}
              errorMessage={errors.firstName}
            />
            <Input
              label="Last Name"
              name="lastName"
              placeholder="Enter Last Name"
              value={tempOwner.lastName}
              onChange={handleInputChange}
              errorMessage={errors.lastName}
            />
            <Input
              label="Ownership Percentage"
              name="ownershipPercentage"
              placeholder="51%"
              value={tempOwner.ownershipPercentage}
              onChange={handleInputChange}
              errorMessage={errors.ownershipPercentage}
            />
            <Input
              label="Email Address"
              name="email"
              placeholder="Enter Email Address"
              type="email"
              value={tempOwner.email}
              onChange={handleInputChange}
              errorMessage={errors.email}
            />
            <PhoneInput
              label="Business Phone Number"
              name="businessPhoneNumber"
              placeholder="7010203040"
              value={tempOwner.businessPhoneNumber}
              onChange={handleInputChange}
              errorMessage={errors.businessPhoneNumber}
            />
            <Input
              label="Date of Birth"
              name="dob"
              placeholder="DD/MM/YYYY"
              type="date"
              value={tempOwner.dob}
              onChange={handleInputChange}
              errorMessage={errors.dob}
            />
            <Select
              label="Nationality"
              name="nationality"
              options={countries}
              value={tempOwner.nationality}
              onChange={handleInputChange}
              placeholder="Select Country"
              errorMessage={errors.nationality}
            />
            <Select
              label="ID Document Type"
              name="documentType"
              options={documents}
              value={tempOwner.documentType}
              onChange={handleInputChange}
              placeholder="Select Document Type"
              errorMessage={errors.documentType}
            />
          </div>

          <div className="space-y-4 pt-4 ">
            <div className="space-y-2">
              <h2 className="body-sm-semibold text-[#1D1A27]">ID Document</h2>
              <p className="text-[10px] text-[#514A68]">
                Upload the front and back of a government-issued ID
              </p>
              <FileInput name="owner-temp-id" />
            </div>

            <div className="space-y-2">
              <h2 className="body-sm-semibold text-[#1D1A27]">
                Proof of address
              </h2>
              <p className="text-[10px] text-[#514A68]">
                Upload a utility bill, bank statement, etc.
              </p>
              <FileInput name="owner-temp-address" />
            </div>
          </div>

          <div className="flex items-center justify-start gap-4 pt-4">
              <Button
                variant="SECONDARY"
                size="SMALL"
                type="button"
                className="bg-white text-[#1D1A27] border border-[#EEEEF4]"
                onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            <Button size="SMALL" type="button" onClick={saveOwner}>
              Add Owner
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="w-full h-16 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded text-[#514A68] hover:bg-gray-50 transition-all font-medium">
          <PlusIcon />
          Add Another Owner
        </button>
      )}
    </div>
  );
};

export default BusinessOwnersForm;