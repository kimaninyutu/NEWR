import { Controller, useFormContext } from "react-hook-form";
import { PenIcon } from "@/components/shared/icons";
import Checkbox from "@/components/shared/form/checkbox";
import type { KybFullType } from "@/utils/lib/form-validation/kyb-validation";

interface KybReviewProps {
  formData: KybFullType;
  onEdit: (step: number) => void;
}

const nextSteps = [
  {
    id: 1,
    text: "Next, you'll continue to our verification partner to upload your company documents (certificate of incorporation, company details and ownership records).",
  },
  {
    id: 2,
    text: "You'll also list your directors and everyone who owns 5% or more of the business. Each of them will be emailed a link to verify their identity.",
  },
  {
    id: 3,
    text: "Once you continue, you will not be able to edit the details above. Please review carefully before proceeding.",
  },
];

const KybReview = ({ formData, onEdit }: KybReviewProps) => {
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

      {/* NEXT STEPS */}
      <div className="bg-[#F9F9F9] p-6 rounded-[10px]">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          What happens next
        </h2>
        <ul className="space-y-4">
          {nextSteps.map((doc) => (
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
              label="I confirm I will list everyone who owns 5% or more of, or controls, this business during verification, and that their details will be accurate."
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
  <div className="min-w-0 space-y-1">
    <p className="text-[12px] text-[#514A68] font-normal tracking-tight">
      {label}
    </p>
    <p className="text-[12px] font-medium text-[#363146] leading-tight wrap-anywhere">
      {value || "—"}
    </p>
  </div>
);

export default KybReview;
