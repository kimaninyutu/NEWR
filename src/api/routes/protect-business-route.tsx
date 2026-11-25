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
import { LoadingState } from "@/components/shared/rolla-loader";

const ProtectBusinessRoute = ({ children }: { children: ReactNode }) => {
  const dispatch = useDispatch();
  // Re-render on navigation. The redirect reads window.location: hire wizards
  // update the address bar (draft id and stage) without telling the router.
  useLocation();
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
          currentPath(),
        )}
        replace
      />
    );
  }

  if (loading) {
    return (
      <LoadingState className="h-screen" size={80} />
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
