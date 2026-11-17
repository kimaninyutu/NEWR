import { useEffect, useMemo, useState } from "react";
import { Controller, FormProvider, useForm, useFormContext } from "react-hook-form";
import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import CityInput from "@/components/shared/form/city-input";
import FileInput from "@/components/shared/form/file-input";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import SearchableSelect from "@/components/shared/form/searchable-select";
import Select from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { CloseIcon } from "@/components/shared/icons";
import { toStateName, useLocation } from "@/hooks/use-location";
import { useToast } from "@/utils/hooks/useToast";
import { kybService } from "@/utils/lib/api";
import { getErrorMessage, handleServerValidationError } from "@/utils/lib/error-utils";
import type {
  BusinessDetails,
  OnboardingMetadataData,
  OnboardingOwner,
} from "@/utils/lib/types/kyb.types";
import KybComplianceFields, { type KybComplianceFormValues } from "@/pages/kyb/components/kyb-compliance-fields";
import OperatingAddressFields, { type OperatingAddressFormValues } from "@/pages/kyb/components/operating-address-fields";
import { LoadingState } from "@/components/shared/rolla-loader";

type OwnerValues = {
  title: string;
  id_document_number: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  has_control: boolean;
  proofOfAddress: File | null;
};

type TopUpValues = KybComplianceFormValues & OperatingAddressFormValues & {
  industry_code: string;
  account_purpose: string;
  account_purpose_other: string;
  source_of_funds: string;
  source_of_funds_description: string;
  estimated_annual_revenue: string;
  website: string;
  ownership_attested: boolean;
  owners: Record<string, OwnerValues>;
  formation_type: string;
  formationFile: File | null;
  proofOfAddressFile: File | null;
  natureOfBusinessFiles: File[];
};

const COMPLIANCE_KEYS = [
  "high_risk_activities", "high_risk_activities_explanation", "operates_in_prohibited_countries",
  "conducts_money_services", "money_services_description", "money_services_through_platform",
] as const;
const BUSINESS_KEYS = new Set<string>([
  "industry_code", "account_purpose", "account_purpose_other", "source_of_funds", "source_of_funds_description",
  "estimated_annual_revenue",
  "website", "operating_address", "ownership_attested", "control_person", ...COMPLIANCE_KEYS,
]);
const OWNER_KEYS = new Set(["title", "id_document_number", "residential_address", "proof_of_address"]);
const DOCUMENT_KEYS = new Set(["business_formation", "proof_of_address", "proof_of_nature_of_business"]);
const FORMATION_TYPES = ["CERTIFICATE_OF_INCORPORATION", "ARTICLES_OF_INCORPORATION", "INCORPORATION_DOCUMENTS"];

// Bridge takes each file as its own document (24MB max); the backend skips anything else.
const NATURE_OF_BUSINESS_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_NATURE_OF_BUSINESS_FILES = 5;
const MAX_DOCUMENT_BYTES = 24 * 1024 * 1024;

const validateNatureOfBusinessFiles = (files: File[]) => {
  if (files.length > MAX_NATURE_OF_BUSINESS_FILES) return `Upload up to ${MAX_NATURE_OF_BUSINESS_FILES} files.`;
  if (files.some((file) => !NATURE_OF_BUSINESS_MIME_TYPES.includes(file.type))) return "Upload PDF, JPG or PNG files only.";
  if (files.some((file) => file.size > MAX_DOCUMENT_BYTES)) return "Each file must be 24MB or smaller.";
  return true;
};

const FIELD_LABELS: Record<string, string> = {
  name: "name",
  business_description: "business description",
  registered_address: "registered address",
  tin_value: "tax ID",
  email: "email address",
  dob: "date of birth",
  nationality: "nationality",
  id_document_type: "ID document type",
  id_document_front: "ID document (front)",
  id_document_back: "ID document (back)",
};

type ParsedFields = {
  business: Set<string>;
  owners: Map<string, Set<string>>;
  documents: Set<string>;
  unsupported: Array<{ ownerId: string | null; field: string }>;
};

// Splits provider-neutral keys (`business.x`, `owner:<id>.x`, `document.x`) into what this form edits.
const parseRequiredFields = (keys: string[]): ParsedFields => {
  const parsed: ParsedFields = { business: new Set(), owners: new Map(), documents: new Set(), unsupported: [] };
  for (const key of keys) {
    const owner = key.match(/^owner:([^.]+)\.(.+)$/);
    if (owner) {
      const [, ownerId, field] = owner;
      if (OWNER_KEYS.has(field)) parsed.owners.set(ownerId, (parsed.owners.get(ownerId) ?? new Set()).add(field));
      else parsed.unsupported.push({ ownerId, field });
    } else if (key.startsWith("business.") && BUSINESS_KEYS.has(key.slice(9))) {
      parsed.business.add(key.slice(9));
    } else if (key.startsWith("document.") && DOCUMENT_KEYS.has(key.slice(9))) {
      parsed.documents.add(key.slice(9));
    } else {
      parsed.unsupported.push({ ownerId: null, field: key.replace(/^(business|document)\./, "") });
    }
  }
  return parsed;
};

const options = (items?: { key: string; label: string }[], exclude: string[] = []) =>
  (items ?? []).filter((item) => !exclude.includes(item.key)).map((item) => ({ value: item.key, label: item.label }));

const OwnerAddressFields = ({ ownerId }: { ownerId: string }) => {
  const { control, register, watch, setValue } = useFormContext<TopUpValues>();
  const { countries, states, cities, handleCountryChange, handleStateChange, selectedCountry, selectedState } = useLocation({ providerSafe: true });
  const country = watch(`owners.${ownerId}.country`);
  const state = watch(`owners.${ownerId}.state`);

  useEffect(() => {
    if (country && country !== selectedCountry) handleCountryChange(country);
  }, [country, selectedCountry, handleCountryChange]);
  useEffect(() => {
    if (state && state !== selectedState) handleStateChange(state);
  }, [state, selectedState, handleStateChange]);

  return (
    <div className="space-y-3">
      <Controller
        name={`owners.${ownerId}.country`}
        control={control}
        render={({ field }) => (
          <Select
            label="Country of Residence"
            options={countries}
            {...field}
            onChange={(e) => {
              field.onChange(e);
              setValue(`owners.${ownerId}.state`, "");
              setValue(`owners.${ownerId}.city`, "");
            }}
            placeholder="Select Country"
          />
        )}
      />
      <Input label="Residential Address" placeholder="Street address" {...register(`owners.${ownerId}.street`)} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Controller
          name={`owners.${ownerId}.state`}
          control={control}
          render={({ field }) => (
            <Select label="State" options={states} {...field} disabled={states.length === 0} placeholder="Select State" />
          )}
        />
        <CityInput label="City" options={cities} placeholder="Type or select a city" {...register(`owners.${ownerId}.city`)} />
      </div>
      <Input label="Postal Code" optional {...register(`owners.${ownerId}.zip_code`)} />
    </div>
  );
};

async function uploadFile(url: string, headers: Record<string, string> | undefined, file: File): Promise<void> {
  const res = await fetch(url, { method: "PUT", headers, body: file });
  if (!res.ok) throw new Error(`Failed to upload ${file.name}`);
}

interface CompleteProfileStepProps {
  requiredFields: string[];
  onSaved: () => void;
  onClose: () => void;
}

const CompleteProfileStep = ({ requiredFields, onSaved, onClose }: CompleteProfileStepProps) => {
  const { showError, showSuccess } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [business, setBusiness] = useState<BusinessDetails | null>(null);
  const [owners, setOwners] = useState<OnboardingOwner[]>([]);
  const [metadata, setMetadata] = useState<OnboardingMetadataData | null>(null);
  const fields = useMemo(() => parseRequiredFields(requiredFields), [requiredFields]);
  const methods = useForm<TopUpValues>();
  const { control, register, watch, setError, reset, handleSubmit, formState: { errors } } = methods;
  const accountPurpose = watch("account_purpose");

  useEffect(() => {
    Promise.all([kybService.getOnboardingProgress(), kybService.getOnboardingMetadata()])
      .then(([progressRes, metadataRes]) => {
        const progress = progressRes.data.data;
        setMetadata(metadataRes.data.data);
        setBusiness(progress.business);
        setOwners(progress.owners ?? []);
        const b = progress.business;
        reset({
          industry_code: b?.industry_code ?? "",
          account_purpose: b?.account_purpose ?? "",
          account_purpose_other: b?.account_purpose_other ?? "",
          source_of_funds: b?.source_of_funds === "other" ? "" : (b?.source_of_funds ?? ""),
          source_of_funds_description: b?.source_of_funds_description ?? "",
          estimated_annual_revenue: b?.estimated_annual_revenue ?? "",
          website: b?.website ?? "",
          operating_same_as_registered: false,
          operating_street: b?.operating_street ?? "",
          operating_city: b?.operating_city ?? "",
          operating_state: toStateName(b?.operating_country, b?.operating_state),
          operating_zip_code: b?.operating_zip_code ?? "",
          operating_country: b?.operating_country ?? "",
          high_risk_activities: b?.high_risk_activities ?? [],
          high_risk_activities_explanation: b?.high_risk_activities_explanation ?? "",
          operates_in_prohibited_countries: b?.operates_in_prohibited_countries ?? null,
          conducts_money_services: b?.conducts_money_services ?? null,
          money_services_description: b?.money_services_description ?? "",
          money_services_through_platform: b?.money_services_through_platform ?? null,
          has_material_intermediary_ownership: b?.has_material_intermediary_ownership ?? null,
          ownership_attested: false,
          owners: Object.fromEntries((progress.owners ?? []).map((owner) => [owner.owner_id, {
            title: owner.title ?? "",
            id_document_number: owner.id_document_number ?? "",
            street: owner.street ?? "",
            city: owner.city ?? "",
            state: toStateName(owner.country, owner.state),
            zip_code: owner.zip_code ?? "",
            country: owner.country ?? "",
            has_control: owner.has_control,
            proofOfAddress: null,
          }])),
          formation_type: FORMATION_TYPES[0],
          formationFile: null,
          proofOfAddressFile: null,
          natureOfBusinessFiles: [],
        });
      })
      .catch((error) => showError(getErrorMessage(error)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const complianceFields = useMemo(() => {
    const requested = COMPLIANCE_KEYS.filter((key) => fields.business.has(key));
    const shown = new Set<keyof KybComplianceFormValues>(requested);
    if (shown.has("high_risk_activities_explanation")) shown.add("high_risk_activities");
    if (shown.has("money_services_description") || shown.has("money_services_through_platform")) shown.add("conducts_money_services");
    if (shown.has("high_risk_activities")) shown.add("high_risk_activities_explanation");
    if (shown.has("conducts_money_services")) {
      shown.add("money_services_description");
      shown.add("money_services_through_platform");
    }
    return [...shown];
  }, [fields]);

  const ownerName = (ownerId: string | null) => {
    const owner = owners.find((item) => item.owner_id === ownerId);
    return owner ? `${owner.first_name} ${owner.last_name}` : "";
  };

  const onSubmit = async (values: TopUpValues) => {
    if (!business) return;
    if (fields.business.has("ownership_attested") && !values.ownership_attested) {
      setError("ownership_attested", { message: "Confirm the ownership information to continue" });
      return;
    }
    setSaving(true);
    try {
      const businessId = business.business_id;
      const b = fields.business;
      const payload: Record<string, unknown> = {};
      if (b.has("industry_code")) payload.industry_code = values.industry_code;
      if (b.has("account_purpose") || b.has("account_purpose_other")) {
        payload.account_purpose = values.account_purpose;
        payload.account_purpose_other = values.account_purpose === "other" ? values.account_purpose_other : null;
      }
      if (b.has("source_of_funds")) payload.source_of_funds = values.source_of_funds;
      if (b.has("source_of_funds_description")) payload.source_of_funds_description = values.source_of_funds_description;
      if (b.has("estimated_annual_revenue")) payload.estimated_annual_revenue = values.estimated_annual_revenue;
      if (b.has("website")) payload.website = values.website;
      if (b.has("operating_address")) {
        Object.assign(payload, {
          operating_street: values.operating_street, operating_city: values.operating_city,
          operating_state: values.operating_state || null, operating_zip_code: values.operating_zip_code || null,
          operating_country: values.operating_country,
        });
      }
      if (complianceFields.length > 0) {
        const activities = values.high_risk_activities ?? [];
        Object.assign(payload, {
          high_risk_activities: activities,
          high_risk_activities_explanation: activities.includes("none_of_the_above") ? null : values.high_risk_activities_explanation,
          operates_in_prohibited_countries: values.operates_in_prohibited_countries,
          conducts_money_services: values.conducts_money_services,
          money_services_description: values.conducts_money_services ? values.money_services_description : null,
          money_services_through_platform: values.conducts_money_services ? values.money_services_through_platform : null,
        });
      }
      if (b.has("ownership_attested")) payload.ownership_attested = true;
      if (Object.keys(payload).length > 0) await kybService.updateBusinessDetails(businessId, payload);

      for (const owner of owners) {
        const requested = fields.owners.get(owner.owner_id) ?? new Set<string>();
        const ownerValues = values.owners[owner.owner_id];
        const ownerPayload: Record<string, unknown> = {};
        if (b.has("control_person") && ownerValues.has_control !== owner.has_control) {
          ownerPayload.has_control = ownerValues.has_control;
        }
        if (requested.has("title") || (b.has("control_person") && ownerValues.has_control)) ownerPayload.title = ownerValues.title;
        if (requested.has("id_document_number")) ownerPayload.id_document_number = ownerValues.id_document_number;
        if (requested.has("residential_address")) {
          Object.assign(ownerPayload, {
            street: ownerValues.street, city: ownerValues.city, state: ownerValues.state || null,
            zip_code: ownerValues.zip_code || null, country: ownerValues.country,
          });
        }
        if (Object.keys(ownerPayload).length > 0) {
          await kybService.updateBusinessOwner(businessId, owner.owner_id, ownerPayload);
        }
        if (requested.has("proof_of_address") && ownerValues.proofOfAddress) {
          const res = await kybService.getOwnerFileUrl(businessId, owner.owner_id, { file_category: "proof_of_address" });
          const { url, file_key, file_id, headers } = res.data.data;
          await uploadFile(url, headers, ownerValues.proofOfAddress);
          await kybService.registerOwnerFiles(businessId, owner.owner_id, { proof_of_address: file_key ?? file_id });
        }
      }

      const documents: Array<{ type: string; file: File | null }> = [
        ...(fields.documents.has("business_formation") ? [{ type: values.formation_type, file: values.formationFile }] : []),
        ...(fields.documents.has("proof_of_address") ? [{ type: "PROOF_OF_ADDRESS", file: values.proofOfAddressFile }] : []),
        ...(fields.documents.has("proof_of_nature_of_business")
          ? values.natureOfBusinessFiles.map((file) => ({ type: "PROOF_OF_NATURE_OF_BUSINESS", file }))
          : []),
      ];
      for (const document of documents) {
        if (!document.file) continue;
        const res = await kybService.getDocumentFileUrl(businessId, { file_category: document.type.toLowerCase() });
        const { url, file_key, file_id, headers } = res.data.data;
        await uploadFile(url, headers, document.file);
        await kybService.registerDocument(businessId, { type: document.type, name: document.file.name, file_id: file_key ?? file_id });
      }

      showSuccess("Details saved.");
      onSaved();
    } catch (error) {
      if (!handleServerValidationError(error, setError, showError)) showError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const b = fields.business;
  return (
    <div className="bg-white rounded w-[560px] max-w-[95vw] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <div>
          <h2 className="h6 text-(--color-text-heading)">A few more details</h2>
          <p className="body-sm text-(--color-text-body) mt-1">
            Our banking partner needs this information before opening your account.
          </p>
        </div>
        <button onClick={onClose} type="button" aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading your details…" className="px-6 pb-10" />
      ) : (
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="px-6 pb-6 space-y-5">
            {b.has("industry_code") && (
              <Controller
                name="industry_code"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    label="Industry"
                    name={field.name}
                    options={options(metadata?.industries)}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select Industry"
                    searchPlaceholder="Search industries"
                    errorMessage={errors.industry_code?.message}
                  />
                )}
              />
            )}
            {(b.has("account_purpose") || b.has("account_purpose_other")) && (
              <>
                <Controller
                  name="account_purpose"
                  control={control}
                  render={({ field }) => (
                    <Select label="Account Purpose" options={options(metadata?.account_purpose)} {...field}
                      placeholder="Select Account Purpose" errorMessage={errors.account_purpose?.message} />
                  )}
                />
                {accountPurpose === "other" && (
                  <Input label="Describe the account purpose" {...register("account_purpose_other")}
                    errorMessage={errors.account_purpose_other?.message} />
                )}
              </>
            )}
            {b.has("source_of_funds") && (
              <Controller
                name="source_of_funds"
                control={control}
                render={({ field }) => (
                  <Select label="Source of Funds" options={options(metadata?.source_of_funds, ["other"])} {...field}
                    placeholder="Select Source of Funds" errorMessage={errors.source_of_funds?.message} />
                )}
              />
            )}
            {b.has("source_of_funds_description") && (
              <Textarea
                label="Describe your source of funds"
                placeholder="e.g. Revenue from subscriptions paid by logistics companies"
                {...register("source_of_funds_description")}
                errorMessage={errors.source_of_funds_description?.message}
              />
            )}
            {b.has("estimated_annual_revenue") && (
              <Controller
                name="estimated_annual_revenue"
                control={control}
                render={({ field }) => (
                  <Select label="Estimated Annual Revenue" options={options(metadata?.estimated_annual_revenue)} {...field}
                    placeholder="Select Annual Revenue" errorMessage={errors.estimated_annual_revenue?.message} />
                )}
              />
            )}
            {b.has("website") && (
              <Input label="Website" placeholder="https://example.com" {...register("website")} errorMessage={errors.website?.message} />
            )}
            {b.has("operating_address") && <OperatingAddressFields forceSeparate />}
            {complianceFields.length > 0 && (
              <KybComplianceFields activities={metadata?.high_risk_activities ?? []} fields={complianceFields} />
            )}

            {b.has("control_person") && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#1D1A27]">Who controls the business?</p>
                <p className="text-xs text-[#8B83A4]">Mark at least one owner as a control person, usually the CEO or a director.</p>
                {owners.map((owner) => (
                  <div key={owner.owner_id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="body-sm-medium text-[#1D1A27]">{owner.first_name} {owner.last_name}</span>
                      <Controller
                        name={`owners.${owner.owner_id}.has_control`}
                        control={control}
                        render={({ field }) => <Toggle checked={Boolean(field.value)} onChange={field.onChange} />}
                      />
                    </div>
                    {watch(`owners.${owner.owner_id}.has_control`) && !fields.owners.get(owner.owner_id)?.has("title") && (
                      <Input label="Job Title" placeholder="e.g. CEO" {...register(`owners.${owner.owner_id}.title`)} />
                    )}
                  </div>
                ))}
              </div>
            )}

            {[...fields.owners.entries()].map(([ownerId, ownerFields]) => (
              <div key={ownerId} className="space-y-3 pt-3 border-t border-[#EEEEF4]">
                <p className="text-sm font-semibold text-[#1D1A27]">{ownerName(ownerId)}</p>
                {ownerFields.has("title") && (
                  <Input label="Job Title" placeholder="e.g. CEO" {...register(`owners.${ownerId}.title`)} />
                )}
                {ownerFields.has("id_document_number") && (
                  <Input label="ID Number" {...register(`owners.${ownerId}.id_document_number`)} />
                )}
                {ownerFields.has("residential_address") && <OwnerAddressFields ownerId={ownerId} />}
                {ownerFields.has("proof_of_address") && (
                  <Controller
                    name={`owners.${ownerId}.proofOfAddress`}
                    control={control}
                    render={({ field }) => (
                      <FileInput label="Proof of Address" name={`owner-poa-${ownerId}`}
                        helperText="A utility bill or bank statement from the last 90 days"
                        onChange={(files) => field.onChange(files?.[0] ?? null)} />
                    )}
                  />
                )}
              </div>
            ))}

            {fields.documents.has("business_formation") && (
              <div className="space-y-3 pt-3 border-t border-[#EEEEF4]">
                <Controller
                  name="formation_type"
                  control={control}
                  render={({ field }) => (
                    <Select label="Formation Document" {...field}
                      options={options(metadata?.kyb_document_type).filter((option) => FORMATION_TYPES.includes(option.value))} />
                  )}
                />
                <Controller
                  name="formationFile"
                  control={control}
                  render={({ field }) => (
                    <FileInput name="formation-document" onChange={(files) => field.onChange(files?.[0] ?? null)} />
                  )}
                />
              </div>
            )}
            {fields.documents.has("proof_of_address") && (
              <Controller
                name="proofOfAddressFile"
                control={control}
                render={({ field }) => (
                  <FileInput label="Business Proof of Address" name="business-proof-of-address"
                    helperText="A utility bill, bank statement or lease for your operating address"
                    onChange={(files) => field.onChange(files?.[0] ?? null)} />
                )}
              />
            )}
            {fields.documents.has("proof_of_nature_of_business") && (
              <Controller
                name="natureOfBusinessFiles"
                control={control}
                rules={{ validate: validateNatureOfBusinessFiles }}
                render={({ field }) => (
                  <FileInput label="Proof of Business Activity" name="proof-of-nature-of-business" multiple
                    accept=".pdf,.jpg,.jpeg,.png" formatHint="PDF, JPG or PNG (max 24MB each, up to 5 files)"
                    helperText="Documents showing what your business does, e.g. recent customer invoices with proof of payment, signed customer or supplier contracts, or evidence of services delivered. Pre-revenue? A business plan, pitch deck or product screenshots work. They should match your business name and description."
                    errorMessage={errors.natureOfBusinessFiles?.message}
                    onChange={(files) => field.onChange(files ? Array.from(files) : [])} />
                )}
              />
            )}

            {b.has("ownership_attested") && (
              <div>
                <Controller
                  name="ownership_attested"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={Boolean(field.value)}
                      onChange={field.onChange}
                      label="I confirm our listed owners are everyone who owns 25% or more of, or controls, this business."
                      className="items-start"
                    />
                  )}
                />
                {errors.ownership_attested && <p className="text-red-500 text-xs mt-2">{errors.ownership_attested.message}</p>}
              </div>
            )}

            {fields.unsupported.length > 0 && (
              <div className="rounded bg-[#FFF8E6] px-4 py-3">
                <p className="body-sm text-(--color-text-body)">
                  Contact support to update:{" "}
                  {fields.unsupported
                    .map(({ ownerId, field }) => `${ownerId ? `${ownerName(ownerId)} — ` : ""}${FIELD_LABELS[field] ?? field.replace(/_/g, " ")}`)
                    .join(", ")}
                </p>
              </div>
            )}

            <Button className="w-full" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save and continue"}
            </Button>
          </form>
        </FormProvider>
      )}
    </div>
  );
};

export default CompleteProfileStep;
