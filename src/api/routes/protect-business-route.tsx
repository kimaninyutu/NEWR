/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { type ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import { kybService } from "@/utils/lib/api";
import {
  clearBusinessData,
  setBusinessId,
  setBusinessStatusFields,
  setKybData,
} from "@/utils/lib/store/business-store/businessSlice";

const ProtectBusinessRoute = ({ children }: { children: ReactNode }) => {
  const dispatch = useDispatch();
  const { token } = useSelector((state: RootState) => state.auth);
  const { business_id, blaaiz_kyc_status } = useSelector(
    (state: RootState) => state.business,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const checkProgress = async () => {
      try {
        const response = await kybService.getOnboardingProgress();
        if (response.data.status === "success" && response.data.data) {
          const progress = response.data.data;
          if (progress.business) {
            dispatch(setBusinessId(progress.business.business_id));
            dispatch(
              setBusinessStatusFields({
                kyc_status: progress.business.kyc_status,
                blaaiz_kyc_status: progress.business.blaaiz_kyc_status,
              }),
            );
            dispatch(
              setKybData({
                ...progress.business,
                trading_name: progress.business.trading_name ?? undefined,
                industry_code: progress.business.industry_code ?? undefined,
                source_of_funds_description: progress.business.source_of_funds_description ?? undefined,
                high_risk_activities: progress.business.high_risk_activities ?? [],
                tin_label: progress.business.tin_label ?? undefined,
                tin_value: progress.business.tin_value ?? undefined,
                owners: progress.owners.map((owner) => ({
                  owner_id: owner.owner_id,
                  first_name: owner.first_name,
                  last_name: owner.last_name,
                  email: owner.email,
                  phone: owner.phone,
                  phone_country_code: owner.phone_country_code || "",
                  dob: owner.dob,
                  nationality: owner.nationality,
                  ownership_percentage: String(owner.ownership_percentage),
                  is_beneficial_owner: owner.is_beneficial_owner,
                  is_signer: owner.is_signer,
                  has_control: owner.has_control,
                  id_document_type: owner.id_document_type,
                  id_document_number: owner.id_document_number ?? "",
                  id_expiry_date: owner.id_expiry_date ?? undefined,
                  street: owner.street ?? "",
                  city: owner.city ?? "",
                  state: owner.state,
                  zip_code: owner.zip_code,
                  country: owner.country ?? "",
                  title: owner.title,
                  is_director: owner.is_director ?? undefined,
                  proof_of_address_file_id: owner.proof_of_address_file_id,
                  id_document_front_file_id: owner.id_document_front_file_id,
                  id_document_back_file_id: owner.id_document_back_file_id,
                })),
              }),
            );
          } else {
            // Server is authoritative: no business means any stale
            // business_id/blaaiz_kyc_status left over from a previous
            // session must not leak into this one.
            dispatch(clearBusinessData());
          }
        }
      } catch (error) {
        console.error("Error fetching onboarding progress in guard:", error);
      } finally {
        setLoading(false);
      }
    };

    checkProgress();
  }, [token, dispatch]);

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <svg
          className="animate-spin h-10 w-10 text-[#3c329d]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    );
  }

  if (
    !business_id ||
    blaaiz_kyc_status === null ||
    blaaiz_kyc_status === "PENDING"
  ) {
    // Needs to complete KYB form
    return <Navigate to="/auth/kyb" replace />;
  }

  if (blaaiz_kyc_status === "PROCESSING" || blaaiz_kyc_status === "REJECTED") {
    return <Navigate to="/auth/kyb-review" replace />;
  }

  if (blaaiz_kyc_status !== "VERIFIED") {
    return <Navigate to="/auth/kyb" replace />;
  }

  // Allowed to see dashboard if VERIFIED, or if we assume VERIFIED for now
  return children;
};

export default ProtectBusinessRoute;
