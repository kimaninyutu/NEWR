import { Controller, useFormContext } from "react-hook-form";
import { PenIcon } from "@/components/shared/icons";
import Checkbox from "@/components/shared/form/checkbox";
import type {
  KybFullType,
  BusinessOwnerType,
  BusinessDocumentsType,
} from "@/utils/lib/form-validation/kyb-validation";
import { formatFileSize } from "@/utils/utils";

interface KybReviewProps {
  formData: KybFullType;
  owners: BusinessOwnerType[];
  documents: BusinessDocumentsType[];
  onEdit: (step: number) => void;
}

const reqDocs = [
  {
    id: 1,
    text: "By submitting, you confirm that all information provided is accurate and complete. Your application will be reviewed by our verification team, which typically takes 1-3 business days.",
  },
  {
    id: 2,
    text: "Once submitted, you will not be able to edit this information. Please review carefully before proceeding.",
  },
];

const KybReview = ({ formData, owners, documents, onEdit }: KybReviewProps) => {
  const { control, formState: { errors } } = useFormContext<KybFullType>();
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* SECTION 1: BUSINESS INFORMATION */}
      <div className="bg-[#F7F8FF] p-6 rounded">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[13px] font-bold text-[#1D1A27]">
            Business Information
          </h3>
          <button
            type="button"
            onClick={() => onEdit(0)}
            className="text-[12px] font-bold text-[#3C329D] hover:opacity-80 flex items-center gap-4">
            <PenIcon />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-2">
          <DetailItem label="Business Name" value={formData.business_name} />
          <DetailItem
            label="Registration Number"
            value={formData.registration_number}
          />
          <DetailItem
            label="Trading Name"
            value={formData.trading_name || "—"}
          />
          <DetailItem label="Business Email" value={formData.email} />
          <DetailItem label="Phone Number" value={formData.phone} />
          <DetailItem
            label="Incorporation Country"
            value={formData.incorporation_country}
          />
          <DetailItem
            label="Operating Country"
            value={
              formData.operating_same_as_registered === false
                ? formData.operating_country || ""
                : formData.incorporation_country
            }
          />
          <DetailItem label="Website" value={formData.website || "—"} />
          <DetailItem label="Postal Code" value={formData.zip_code} />
          {formData.tin_label && (
            <DetailItem
              label={formData.tin_label}
              value={formData.tin_value || "—"}
            />
          )}
          <div className="col-span-2">
            <DetailItem
              label="Registered Address"
              value={`${formData.street}, ${formData.city}, ${formData.state}`}
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: OWNERSHIP & MANAGEMENT */}
      <div className="b ">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[13px] font-bold text-[#1D1A27]">
            Ownership & Management
          </h3>
          <button
            type="button"
            onClick={() => onEdit(1)}
            className="text-[12px] font-bold text-[#3C329D] hover:opacity-80 flex items-center gap-4">
            <PenIcon />
            Edit
          </button>
        </div>

        <div className="space-y-4">
          {owners.map((owner, idx) => (
            <div key={idx} className="bg-[#F7F8FF] p-4 rounded-[10px]">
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
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: CORPORATE DOCUMENTS */}
      <div className="bg-[#F7F8FF] p-6 rounded-[10px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[13px] font-bold text-[#1D1A27]">
            Corporate Documents
          </h3>
          <button
            type="button"
            onClick={() => onEdit(2)}
            className="text-[12px] font-bold text-[#3C329D] hover:opacity-80 flex items-center gap-4">
            <PenIcon />
            Edit
          </button>
        </div>

        <div className="space-y-3">
          {documents.map((doc, idx) => (
            <div key={idx} className="flex justify-between items-center">
              <div className="flex flex-col">
                <span className="body-sm-semibold text-(--color-text-body)">
                  {doc.documentName}.pdf
                </span>
                <span className="body-xs text-(--color-text-caption)">
                  {doc.file ? formatFileSize(doc.file.size) : "Uploaded"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FINAL SUBMISSION NOTE */}
      <div className="bg-[#F9F9F9] p-6 rounded-[10px]">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          Required Documents
        </h2>
        <ul className="space-y-4">
          {reqDocs.map((doc) => (
            <li key={doc.id} className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-[100%] bg-(--color-text-body) flex-shrink-0"></span>
              <span className="body-sm-medium text-(--color-text-body)">
                {doc.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4">
        <Controller
          name="ownership_attested"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={Boolean(field.value)}
              onChange={field.onChange}
              label="I confirm the owners listed above are everyone who owns 25% or more of, or controls, this business, and that their details are accurate."
              className="items-start"
            />
          )}
        />
        {errors.ownership_attested && (
          <p className="text-red-500 text-xs mt-2">
            {errors.ownership_attested.message}
          </p>
        )}
      </div>
    </div>
  );
};

const DetailItem = ({ label, value }: { label: string; value: string }) => (
  <div className="space-y-1">
    <p className="text-[12px] text-[#514A68] font-normal tracking-tight">
      {label}
    </p>
    <p className="text-[12px] font-medium text-[#363146] leading-tight break-words">
      {value || "—"}
    </p>
  </div>
);

export default KybReview;
