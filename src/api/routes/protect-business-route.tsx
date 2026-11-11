/* eslint-disable react-hooks/set-state-in-effect */
import { type ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import { kybService } from "@/utils/lib/api";
import {
  clearBusinessData,
  setBusinessId,
  setBusinessStatusFields,
  setKybData,
} from "@/utils/lib/store/business-store/businessSlice";
import { currentPath, withRedirect } from "@/utils/lib/auth-redirect";

const ProtectBusinessRoute = ({ children }: { children: ReactNode }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { token, sessionExpired } = useSelector(
    (state: RootState) => state.auth,
  );
  const { business_id, onboarding_step } = useSelector(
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
                onboarding_step: progress.current_step,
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
                owners: progress.owners,
              }),
            );
          } else {
            // Server is authoritative: no business means any stale
            // business_id/onboarding_step left over from a previous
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
    return (
      <Navigate
        to={withRedirect(
          sessionExpired ? "/session-expired" : "/auth/login",
          currentPath(location),
        )}
        replace
      />
    );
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

  if (onboarding_step === "submitted" || onboarding_step === "failed") {
    return <Navigate to="/auth/kyb-review" replace />;
  }

  if (!business_id || onboarding_step !== "approved") {
    // Still filling in business details or completing Didit's verification
    return <Navigate to="/auth/kyb" replace />;
  }

  return children;
};

export default ProtectBusinessRoute;
