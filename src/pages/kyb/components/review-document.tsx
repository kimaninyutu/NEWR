import {
  type BusinessDetailType,
  type BusinessDocumentsType,
  type BusinessOwnerType,
} from "@/utils/lib/form-validation/kyb-validation";

interface ReviewDocumentsProps {
  formData: BusinessDetailType;
  owners: BusinessOwnerType[];
  documents: BusinessDocumentsType[];
}

const ReviewDocuments = ({
  formData,
  owners,
  documents,
}: ReviewDocumentsProps) => {
  return (
    <div className="mb-8 space-y-6">
      <div className="bg-[#F9F9F9] rounded-lg p-6 border border-[#EEEEF4] space-y-8">
        {/* Business Details Section */}
        <section className="space-y-4">
          <h2 className="text-sm font-bold text-[#1D1A27] uppercase tracking-wider">
            Business Details
          </h2>
          <div className="grid grid-cols-1 gap-y-4">
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">Business Name</span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {formData.businessName || "—"}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">
                Registration Number
              </span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {formData.registrationNumber || "—"}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">Email Address</span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {formData.businessEmail || "—"}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">Phone Number</span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {formData.businessPhoneNumber || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Owners & Documents Section */}
        <section className="space-y-4">
          <h2 className="text-sm font-bold text-[#1D1A27] uppercase tracking-wider">
            Verification Summary
          </h2>
          <div className="grid grid-cols-1 gap-y-4">
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">Business Owners</span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {owners.length} Registered
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#EEEEF4] pb-3">
              <span className="text-xs text-[#514A68]">Uploaded Documents</span>
              <span className="text-sm font-semibold text-[#1D1A27]">
                {documents.length} Files
              </span>
            </div>
          </div>
        </section>

        {/* Final Note */}
        <div className="pt-4">
          <p className="text-[11px] text-[#514A68] leading-relaxed italic">
            * By clicking submit, you confirm that all information provided is
            accurate and complete. Your application will be reviewed by our
            verification team within 1-3 business days.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReviewDocuments;
