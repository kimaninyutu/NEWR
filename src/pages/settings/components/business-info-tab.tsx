import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import { COUNTRIES } from "@/utils/constants/countries";
import { VerifiedIcon } from "@/components/shared/icons";

const humanize = (value?: string | null) => {
  if (!value) return "—";
  return value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

const getCountryName = (code?: string | null) => {
  if (!code) return "—";
  return (
    COUNTRIES.find((c) => c.code === code || c.name === code)?.name ?? code
  );
};

const Field = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="min-w-0">
    <p className="body-xs text-(--color-text-caption) mb-1">{label}</p>
    <p className="body-sm font-medium text-(--color-text-body) wrap-anywhere">
      {value || "—"}
    </p>
  </div>
);

const BusinessInfoTab = () => {
  const { kybData, kyc_status } = useSelector(
    (state: RootState) => state.business,
  );

  return (
    <div className="w-full space-y-4 p-6 bg-white">
      <div className="w-full flex items-center justify-between">
        <h3 className="body-sm font-semibold text-(--color-text-body)">
          Business Information
        </h3>
      </div>

      <div className="flex items-start justify-between flex-col md:flex-row gap-4">
        {/* <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#E2E8F0] flex items-center justify-center flex-shrink-0">
            <span className="text-[#94A3B8] text-xl font-bold">
              {initials(businessName) || "-"}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <div className="space-y-1">
              <p className="text-(--color-text-body) body-sm-medium">
                Profile Picture
              </p>
              <p className="text-(--color-text-caption) body-xs">
                JPG or PNG, max 2MB
              </p>
            </div>
            <button
              className="bg-[#EEEEF4] rounded  p-2.5 body-xs text-(--color-text-body) hover:bg-[#EEEEF4]/50"
              type="button">
              Upload Photo
            </button>
          </div>
        </div> */}

        {kyc_status === "approved" && (
          <div className="px-2 py-1 rounded-sm bg-[#EEFFEB] body-xs flex items-center gap-3">
            <p className="body-sm-medium">KYC Status:</p>
            <span className="text-(--color-text-success) body-sm-medium">
              Verified
            </span>
            <VerifiedIcon />
          </div>
        )}
      </div>

      <div className="py-3">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-5 gap-x-4">
          <Field label="Business Name" value={kybData.business_name} />
          <Field label="Trading Name" value={kybData.trading_name} />
          <Field
            label="Business Type"
            value={humanize(kybData.business_type)}
          />
          <Field
            label="Registration Number"
            value={kybData.registration_number}
          />
          <Field
            label="Country of Incorporation"
            value={getCountryName(kybData.incorporation_country)}
          />
          <Field
            label="Incorporation Date"
            value={formatDate(kybData.incorporation_date)}
          />
          <Field label="Industry" value={humanize(kybData.industry_type)} />
          <Field label="Email Address" value={kybData.email || kybData.email} />
          <Field label="Phone" value={kybData.phone} />
          <Field
            label="Address"
            value={[
              kybData.street,
              kybData.city,
              kybData.state,
              kybData.zip_code,
            ]
              .filter(Boolean)
              .join(", ")}
          />
        </div>
      </div>

      <div className="mt-8">
        <div className="w-full flex items-center justify-between">
          <h3 className="body-sm font-semibold text-(--color-text-body)">
            Business Owners
          </h3>
        </div>

        {(kybData.owners ?? []).length === 0 ? (
          <p className="body-sm text-(--color-text-caption) py-5">
            No owners on file.
          </p>
        ) : (
          (kybData.owners ?? []).map((owner, index) => (
            <div
              key={owner.owner_id}
              className="py-5 not-first:border-t not-first:border-[#EEEEF4]">
              <p className="body-xs-semibold text-(--color-text-caption) mb-3">
                Owner {index + 1}
              </p>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-5 gap-x-4">
                <Field label="First Name" value={owner.first_name} />
                <Field label="Last Name" value={owner.last_name} />
                <Field label="Phone" value={owner.phone} />
                <Field label="Date of Birth" value={formatDate(owner.dob)} />
                <Field label="Email Address" value={owner.email} />
                <Field
                  label="Nationality"
                  value={getCountryName(owner.nationality)}
                />
                <Field label="Residential Address" value={owner.street} />
                <Field
                  label="Ownership Percentage"
                  value={
                    owner.ownership_percentage != null
                      ? `${owner.ownership_percentage}%`
                      : undefined
                  }
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BusinessInfoTab;
