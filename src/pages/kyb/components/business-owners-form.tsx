import { useState } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { useLocation } from "@/hooks/use-location";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";
import { PlusIcon, TrashIcon } from "@/components/shared/icons";
import {
  businessOwnerSchema,
  type BusinessOwnerType,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";

interface BusinessOwnersFormProps {
  owners: BusinessOwnerType[];
  setOwners: (owners: BusinessOwnerType[]) => void;
  errors: FieldErrors<KybFullType>;
}

const documents = [
  { value: "driversLicence", label: "Drivers Licence" },
  { value: "passport", label: "Passport" },
  { value: "nin", label: "NIN" },
];

const BusinessOwnersForm = ({
  owners,
  setOwners,
  errors: parentErrors,
}: BusinessOwnersFormProps) => {
  const { countries } = useLocation();
  const [isAdding, setIsAdding] = useState(owners.length === 0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
  } = useForm<BusinessOwnerType>({
    resolver: zodResolver(businessOwnerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      ownershipPercentage: "",
      email: "",
      businessPhoneNumber: "",
      dob: "",
      nationality: "",
      documentType: "",
    },
  });

  const onSubmit = (data: BusinessOwnerType) => {
    setOwners([...owners, data]);
    reset();
    setIsAdding(false);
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 ">
          <h2 className="body-md-semibold text-[#1D1A27]">
            {owners.length === 0
              ? "Primary Owner Details"
              : "Additional Owner Details"}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Enter First Name"
              {...register("firstName")}
              errorMessage={errors.firstName?.message}
            />
            <Input
              label="Last Name"
              placeholder="Enter Last Name"
              {...register("lastName")}
              errorMessage={errors.lastName?.message}
            />
            <Input
              label="Ownership Percentage"
              placeholder="51%"
              {...register("ownershipPercentage")}
              errorMessage={errors.ownershipPercentage?.message}
            />
            <Input
              label="Email Address"
              placeholder="Enter Email Address"
              type="email"
              {...register("email")}
              errorMessage={errors.email?.message}
            />
            <Controller
              name="businessPhoneNumber"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  label="Business Phone Number"
                  placeholder="7010203040"
                  {...field}
                  errorMessage={errors.businessPhoneNumber?.message}
                />
              )}
            />
            <Input
              label="Date of Birth"
              placeholder="DD/MM/YYYY"
              type="date"
              {...register("dob")}
              errorMessage={errors.dob?.message}
            />
            <Controller
              name="nationality"
              control={control}
              render={({ field }) => (
                <Select
                  label="Nationality"
                  options={countries}
                  placeholder="Select Country"
                  {...field}
                  errorMessage={errors.nationality?.message}
                />
              )}
            />
            <Controller
              name="documentType"
              control={control}
              render={({ field }) => (
                <Select
                  label="ID Document Type"
                  options={documents}
                  placeholder="Select Document Type"
                  {...field}
                  errorMessage={errors.documentType?.message}
                />
              )}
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
                onClick={() => {
                  setIsAdding(false);
                  reset();
                }}>
                Cancel
              </Button>
            <Button size="SMALL" type="submit">
              Add Owner
            </Button>
          </div>
        </form>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="w-full h-16 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded text-[#514A68] hover:bg-gray-50 transition-all font-medium">
            <PlusIcon />
            Add Another Owner
          </button>
          {parentErrors.owners && (
            <p className="text-red-500 text-xs mt-2">{parentErrors.owners.message}</p>
          )}
        </>
      )}
    </div>
  );
};

export default BusinessOwnersForm;