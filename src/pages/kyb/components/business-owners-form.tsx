import { useState, useEffect } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { useLocation } from "@/hooks/use-location";
import FileInput from "@/components/shared/form/file-input";
import CityInput from "@/components/shared/form/city-input";
import Button from "@/components/shared/form/button";
import Toggle from "@/components/shared/toggle";
import { PlusIcon, TrashIcon, PenIcon } from "@/components/shared/icons";
import {
  businessOwnerSchema,
  BACK_ID_REQUIRED_DOCUMENT_TYPES,
  type BusinessOwnerType,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";
import type { OnboardingMetadataData } from "@/utils/lib/types/kyb.types";
import { kybService } from "@/utils/lib/api";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage, handleServerValidationError } from "@/utils/lib/error-utils";
import { saveOwner } from "../save-owner";

interface BusinessOwnersFormProps {
  owners: BusinessOwnerType[];
  setOwners: (owners: BusinessOwnerType[]) => void;
  errors: FieldErrors<KybFullType>;
  metadata: OnboardingMetadataData | null;
  businessId?: string;
}

const defaultOwnerValues: Partial<BusinessOwnerType> = {
  first_name: "",
  last_name: "",
  ownership_percentage: "",
  email: "",
  phone: "",
  phone_country_code: "",
  dob: "",
  nationality: "",
  id_document_type: "",
  id_document_number: "",
  id_expiry_date: "",
  street: "",
  city: "",
  state: "",
  zip_code: "",
  country: "",
  title: "",
  is_director: false,
  idDocument: undefined,
  idDocumentBack: undefined,
  proofOfAddress: undefined,
  proof_of_address_file_id: null,
  id_document_front_url: null,
  id_document_back_url: null,
  is_beneficial_owner: true,
  is_signer: true,
  has_control: true,
};

const BusinessOwnersForm = ({
  owners,
  setOwners,
  errors: parentErrors,
  metadata,
  businessId,
}: BusinessOwnersFormProps) => {
  const {
    countries,
    states,
    cities,
    handleCountryChange,
    handleStateChange,
    selectedCountry,
    selectedState,
  } = useLocation({ providerSafe: true });

  const { showError, showSuccess } = useToast();

  const [isAdding, setIsAdding] = useState(owners.length === 0);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isDeletingIndex, setIsDeletingIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
    watch,
    setValue,
    setError,
  } = useForm<BusinessOwnerType>({
    resolver: zodResolver(businessOwnerSchema),
    defaultValues: defaultOwnerValues,
  });

  const selectedDocType = watch("id_document_type");
  const selectedCountryVal = watch("country");
  const phoneCountryCode = watch("phone_country_code");
  const selectedStateVal = watch("state");
  const idDocumentFrontUrl = watch("id_document_front_url");
  const idDocumentBackUrl = watch("id_document_back_url");
  const hasControl = watch("has_control") ?? true;

  // Sync useLocation hook with owner's selected country and state
  useEffect(() => {
    if (selectedCountryVal && selectedCountryVal !== selectedCountry) {
      handleCountryChange(selectedCountryVal);
    }
  }, [selectedCountryVal, selectedCountry, handleCountryChange]);

  useEffect(() => {
    if (selectedStateVal && selectedStateVal !== selectedState) {
      handleStateChange(selectedStateVal);
    }
  }, [selectedStateVal, selectedState, handleStateChange]);

  const mapMetadataOptions = (items?: { key: string; label: string }[]) => {
    return (items || []).map((item) => ({
      value: item.key,
      label: item.label,
    }));
  };

  const placeOwner = (owner: BusinessOwnerType): number => {
    const index = editingIndex ?? owners.length;
    const updatedOwners = [...owners];
    updatedOwners[index] = owner;
    setOwners(updatedOwners);
    return index;
  };

  // Each owner is saved (and its files uploaded) as soon as it's added or updated.
  const onSubmit = async (data: BusinessOwnerType) => {
    if (!businessId) {
      showError("Save your business details first.");
      return;
    }
    const owner = { ...data };
    const isNew = !owner.owner_id;
    setIsSaving(true);
    try {
      await saveOwner(businessId, owner);
      placeOwner(owner);
      setEditingIndex(null);
      reset(defaultOwnerValues);
      setIsAdding(false);
      showSuccess(isNew ? "Owner added." : "Owner updated.");
    } catch (error) {
      // The owner was created before a file upload failed: keep it so a retry updates it.
      if (isNew && owner.owner_id) {
        setEditingIndex(placeOwner(owner));
        setValue("owner_id", owner.owner_id);
      }
      if (!handleServerValidationError(error, setError, showError)) showError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const removeOwner = async (index: number) => {
    const owner = owners[index];
    // If owner was already saved to backend, call DELETE first
    if (owner.owner_id && businessId) {
      setIsDeletingIndex(index);
      try {
        const res = await kybService.deleteBusinessOwner(
          businessId,
          owner.owner_id,
        );
        showSuccess(res?.data?.message || "Owner deleted successfully");
      } catch (err) {
        const message =
          err instanceof Error && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response
                ?.data?.message
            : undefined;
        showError(
          message ||
            "Cannot remove the only owner. At least one owner is required.",
        );
        return;
      } finally {
        setIsDeletingIndex(null);
      }
    }
    const newOwners = owners.filter((_, i) => i !== index);
    setOwners(newOwners);
    if (newOwners.length === 0) setIsAdding(true);
  };

  const editOwner = (index: number) => {
    const owner = owners[index];
    reset({
      first_name: owner.first_name,
      last_name: owner.last_name,
      ownership_percentage: owner.ownership_percentage,
      email: owner.email,
      phone: owner.phone ?? "",
      phone_country_code: owner.phone_country_code ?? "",
      dob: owner.dob,
      nationality: owner.nationality,
      id_document_type: owner.id_document_type,
      id_document_number: owner.id_document_number ?? "",
      id_expiry_date: owner.id_expiry_date ?? "",
      street: owner.street ?? "",
      city: owner.city ?? "",
      state: owner.state ?? "",
      zip_code: owner.zip_code ?? "",
      country: owner.country ?? "",
      is_beneficial_owner: owner.is_beneficial_owner ?? true,
      is_signer: owner.is_signer ?? true,
      has_control: owner.has_control ?? true,
      is_director: owner.is_director ?? false,
      title: owner.title ?? "",
      owner_id: owner.owner_id,
      id_document_front_file_id: owner.id_document_front_file_id ?? null,
      id_document_back_file_id: owner.id_document_back_file_id ?? null,
      proof_of_address_file_id: owner.proof_of_address_file_id ?? null,
      id_document_front_url: owner.id_document_front_url ?? null,
      id_document_back_url: owner.id_document_back_url ?? null,
      // Files picked but not yet uploaded stay attached; the inputs can't show them again.
      idDocument: owner.idDocument ?? undefined,
      idDocumentBack: owner.idDocumentBack ?? undefined,
      proofOfAddress: owner.proofOfAddress ?? undefined,
    });
    setEditingIndex(index);
    setIsAdding(true);
  };

  return (
    <div className="mb-8 space-y-6">
      {/* List of added owners */}
      <div className="space-y-4">
        {owners.map((owner, index) => (
          <div
            key={index}
            className="p-8 h-[124px] rounded bg-[#F7F8FF] flex items-center justify-between">
            <div className="flex flex-col space-y-1">
              <div className="flex items-center gap-3">
                <span className="body-md-medium text-[#1D1A27]">
                  {owner.first_name} {owner.last_name}
                </span>

                {(owner.is_beneficial_owner ||
                  Number(owner.ownership_percentage) > 50) && (
                  <span className="body-xs-medium text-[#11A75C] bg-[#E7F6ED] rounded p-1.5">
                    Primary Owner
                  </span>
                )}
              </div>
              <span className="text-sm text-[#514A68]">
                {owner.ownership_percentage}% Ownership
              </span>
              <span className="text-sm text-[#514A68]">{owner.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => editOwner(index)}
                className="text-[#3C329D] hover:text-[#2a2270] transition-colors p-2"
                title="Edit owner"
                aria-label="Edit owner">
                <PenIcon />
              </button>
              <button
                type="button"
                onClick={() => removeOwner(index)}
                disabled={isDeletingIndex === index}
                className="text-red-500 hover:text-red-700 transition-colors p-2 disabled:opacity-50"
                aria-label="Remove owner">
                {isDeletingIndex === index ? (
                  <svg
                    className="animate-spin h-5 w-5 text-red-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <TrashIcon />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Owner Form Card */}
      {isAdding ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <h2 className="body-md-semibold text-[#1D1A27]">
            {editingIndex !== null
              ? "Edit Owner Details"
              : owners.length === 0
                ? "Primary Owner Details"
                : "Additional Owner Details"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Enter First Name"
              {...register("first_name")}
              errorMessage={errors.first_name?.message}
            />
            <Input
              label="Last Name"
              placeholder="Enter Last Name"
              {...register("last_name")}
              errorMessage={errors.last_name?.message}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  key={editingIndex ?? "new-owner"}
                  label="Business Phone Number"
                  placeholder="Enter Phone Number"
                  optional={true}
                  name={field.name}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  value={field.value ?? ""}
                  disabled={field.disabled}
                  ref={field.ref}
                  errorMessage={errors.phone?.message}
                  defaultCountry={phoneCountryCode || ""}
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

            <Input
              label="Email Address"
              placeholder="Enter Email Address"
              type="email"
              {...register("email")}
              errorMessage={errors.email?.message}
            />
            <Input
              label="Ownership Percentage"
              placeholder="51%"
              {...register("ownership_percentage")}
              errorMessage={errors.ownership_percentage?.message}
            />
            <Input
              label="Job Title"
              placeholder="e.g. CEO, Director"
              optional={!hasControl}
              {...register("title")}
              errorMessage={errors.title?.message}
              containerClassName="md:col-span-2"
            />
          </div>
          <Input
            label="Residential Address"
            placeholder="Enter Residential Address"
            {...register("street")}
            errorMessage={errors.street?.message}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              name="id_document_type"
              control={control}
              render={({ field }) => (
                <Select
                  label="ID Document Type"
                  options={mapMetadataOptions(metadata?.id_document_type)}
                  placeholder="Select Document Type"
                  {...field}
                  errorMessage={errors.id_document_type?.message}
                />
              )}
            />
            <Input
              label="ID Number"
              placeholder="Enter ID Document Number"
              {...register("id_document_number")}
              errorMessage={errors.id_document_number?.message}
            />
            <Input
              label="ID Expiry Date"
              type="date"
              optional={true}
              {...register("id_expiry_date")}
              errorMessage={errors.id_expiry_date?.message}
            />

            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <Select
                  label="Country of Residence"
                  options={countries}
                  placeholder="Select Country"
                  name={field.name}
                  onChange={(e) => {
                    field.onChange(e);
                    handleCountryChange(e.target.value);
                    setValue("state", "");
                    setValue("city", "");
                  }}
                  onBlur={field.onBlur}
                  value={field.value ?? ""}
                  disabled={field.disabled}
                  ref={field.ref}
                  errorMessage={errors.country?.message}
                />
              )}
            />
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <Select
                  label="State"
                  options={states}
                  placeholder="Select State"
                  optional={true}
                  name={field.name}
                  onChange={(e) => {
                    field.onChange(e);
                    handleStateChange(e.target.value);
                    setValue("city", "");
                  }}
                  onBlur={field.onBlur}
                  value={field.value ?? ""}
                  disabled={!selectedCountryVal || states.length === 0}
                  ref={field.ref}
                  errorMessage={errors.state?.message}
                />
              )}
            />
            <CityInput
              label="City"
              options={cities}
              placeholder="Type or select a city"
              {...register("city")}
              disabled={!selectedCountryVal}
              errorMessage={errors.city?.message}
            />
            <Input
              label="Zip Code / Postal Code"
              placeholder="Enter Zip Code"
              optional={true}
              {...register("zip_code")}
              errorMessage={errors.zip_code?.message}
            />
          </div>

          <div className="space-y-4 pt-6 pb-2">
            <div className="flex items-center justify-between">
              <span className="body-sm-medium text-[#1D1A27]">
                Is Beneficiary an Owner?
              </span>
              <Controller
                name="is_beneficial_owner"
                control={control}
                render={({ field }) => (
                  <Toggle
                    checked={Boolean(field.value ?? true)}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="body-sm-medium text-[#1D1A27]">
                Is Beneficiary an Authorized Signatory?
              </span>
              <Controller
                name="is_signer"
                control={control}
                render={({ field }) => (
                  <Toggle
                    checked={Boolean(field.value ?? true)}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="body-sm-medium text-[#1D1A27]">
                Is Beneficiary a Director?
              </span>
              <Controller
                name="is_director"
                control={control}
                render={({ field }) => (
                  <Toggle checked={Boolean(field.value)} onChange={field.onChange} />
                )}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="body-sm-medium text-[#1D1A27]">
                Does Beneficiary have control over business?
              </span>
              <Controller
                name="has_control"
                control={control}
                render={({ field }) => (
                  <Toggle
                    checked={Boolean(field.value ?? true)}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <h2 className="body-sm-semibold text-[#1D1A27]">
                ID Document (Front)<span className="text-[#f04c4c]">*</span>
              </h2>
              <p className="text-[10px] text-[#514A68]">
                Upload the front of a government-issued ID
              </p>
              <Controller
                name="idDocument"
                control={control}
                render={({ field: { onChange } }) => (
                  <FileInput
                    name="owner-id-document"
                    errorMessage={errors.idDocument?.message as string}
                    defaultPreview={idDocumentFrontUrl ?? undefined}
                    onChange={(files) =>
                      onChange(files && files.length > 0 ? files[0] : null)
                    }
                  />
                )}
              />
            </div>

            {BACK_ID_REQUIRED_DOCUMENT_TYPES.includes(selectedDocType) && (
              <div className="space-y-2">
                <h2 className="body-sm-semibold text-[#1D1A27]">
                  ID Document (Back)<span className="text-[#f04c4c]">*</span>
                </h2>
                <p className="text-[10px] text-[#514A68]">
                  Upload the back of your Driver's License
                </p>
                <Controller
                  name="idDocumentBack"
                  control={control}
                  render={({ field: { onChange } }) => (
                    <FileInput
                      name="owner-id-document-back"
                      errorMessage={errors.idDocumentBack?.message as string}
                      defaultPreview={idDocumentBackUrl ?? undefined}
                      onChange={(files) =>
                        onChange(files && files.length > 0 ? files[0] : null)
                      }
                    />
                  )}
                />
              </div>
            )}

            <div className="space-y-2">
              <h2 className="body-sm-semibold text-[#1D1A27]">Proof of Address (optional)</h2>
              <p className="text-[10px] text-[#514A68]">
                A utility bill or bank statement from the last 90 days. Some banking partners ask for it.
              </p>
              <Controller
                name="proofOfAddress"
                control={control}
                render={({ field: { onChange } }) => (
                  <FileInput
                    name="owner-proof-of-address"
                    errorMessage={errors.proofOfAddress?.message as string}
                    onChange={(files) =>
                      onChange(files && files.length > 0 ? files[0] : null)
                    }
                  />
                )}
              />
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
                setEditingIndex(null);
                reset(defaultOwnerValues);
              }}>
              Cancel
            </Button>
            <Button size="SMALL" type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : editingIndex !== null ? "Update Owner" : "Add Owner"}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              reset(defaultOwnerValues);
              setIsAdding(true);
            }}
            className="w-full h-16 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded text-[#514A68] hover:bg-gray-50 transition-all font-medium">
            <PlusIcon />
            Add Another Owner
          </button>
          {parentErrors.owners && (
            <p className="text-red-500 text-xs mt-2">
              {parentErrors.owners.message}
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default BusinessOwnersForm;
