import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { useLocation } from "@/hooks/use-location";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";
import { PlusIcon } from "@/components/shared/icons";

const documents = [
  { value: "driversLicence", label: "Drivers Licence" },
  { value: "passport", label: "Passport" },
  { value: "nin", label: "NIN" },
];

const BusinessOwnersForm = () => {
  const { countries, selectedCountry, handleCountryChange } = useLocation();
  return (
    <div className="mb-8 space-y-5">
      <h2 className="body-md-semibold text-(--color-text-body)">
        Primary Owner
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          name="firstName"
          placeholder="Enter First Name"
        />
        <Input
          label="Last Name"
          name="lastName"
          placeholder="Enter Last Name"
        />
        <Input
          label="Ownership Percentage"
          name="ownershipPercentage"
          placeholder="51%"
        />
        <Input
          label="Email Address"
          name="email"
          placeholder="Enter Email Address"
          type="email"
        />
        <PhoneInput
          label="Business Phone Number"
          name="businessPhoneNumber"
          placeholder="7010203040"
        />
        <Input
          label="Date of Birth"
          name="dob"
          placeholder="DD/MM/YYYY"
          type="date"
        />
        <Select
          label="Nationality"
          name="countryOfIncorporation"
          options={countries}
          value={selectedCountry}
          onChange={(e) => handleCountryChange(e.target.value)}
          placeholder="Select Country"
        />
        <Select
          label="ID Document Type"
          name="documentType"
          options={documents}
          placeholder="Select Document Type"
        />
      </div>
      {/* File upload */}
      <div className="space-y-2">
        <h2 className="body-sm-semibold text-(--color-text-body)">
          ID Document
        </h2>
        <p className="body-xs text-(--color-text-caption)">
          Upload the back of a government-issued ID
        </p>
        <FileInput name="Upload  Document" />
      </div>
      <div className="space-y-2">
        <h2 className="body-sm-semibold text-(--color-text-body)">
          Proof of address
        </h2>
        <p className="body-xs text-(--color-text-caption)">
          Upload a utility bill, bank statement, etc.
        </p>
        <FileInput name="Upload  Document" />
      </div>
      {/* Add owner btn */}

      <div className="flex items-center justify-start gap-5">
        <Button
          variant="SECONDARY"
          size="SMALL"
          className="bg-[#F3F3F3] text-[#1D1A27] border-none"
        >
          Cancel
        </Button>
        <Button size="SMALL">Add Owner</Button>
      </div>

      {/* Add new owners */}

      <button className="w-full h-16 my-6 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded">
        <PlusIcon/>
        Add New Owner
      </button>
    </div>
  );
};

export default BusinessOwnersForm;
