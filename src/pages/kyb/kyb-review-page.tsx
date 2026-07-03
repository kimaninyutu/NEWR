import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import Button from "@/components/shared/form/button";
import { useLogout } from "@/utils/hooks/useLogout";
import { kybService } from "@/utils/lib/api";
import {
  setBusinessId,
  setBusinessStatusFields,
} from "@/utils/lib/store/business-store/businessSlice";

const POLL_INTERVAL_MS = 10_000;

export default function KybReviewPage() {
  const { logout, isLoading } = useLogout();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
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
            if (progress.business.blaaiz_kyc_status === "VERIFIED") {
              if (intervalRef.current) clearInterval(intervalRef.current);
              navigate("/", { replace: true });
            }
          }
        }
      } catch {
        // silently ignore — keep polling
      }
    };

    checkStatus();
    intervalRef.current = setInterval(checkStatus, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [dispatch, navigate]);

  return (
    <div className="auth-background">
      <div className="bg-white rounded-xl p-8 w-full md:max-w-[537px]">
        <div className="flex items-center justify-center mb-7">
          <img src="/assets/Logo 1.svg" alt="Logo" />
        </div>

        <h2 className="body-md-semibold text-[#1D1A27] mb-1">
          Verification in Progress
        </h2>
        <p className="text-base text-(--color-text-caption) mb-7">
          Your business application is being reviewed by our verification team
        </p>

        <div className="flex justify-center mb-7">
          <img src="/assets/reviewing-img.png" alt="Reviewing" />
        </div>

        <p className="text-base text-(--color-text-caption) mb-4">
          Thank you for submitting your details. Your identity verification is
          currently under review.
        </p>
        <p className="text-base text-(--color-text-caption) mb-7">
          This process usually takes a short time. We'll notify you as soon as
          your review is complete.
        </p>

        <div className="bg-[#F9F9F9] rounded-[10px] px-6 py-3 mb-7">
          <p className="text-sm font-semibold text-[#1D1A27] mb-1">
            Estimated completion time
          </p>
          <div className="flex items-center gap-2 text-sm text-(--color-text-body)">
            <span className="w-1.5 h-1.5 rounded-full bg-(--color-text-body) flex-shrink-0"></span>
            3 - 5 Working Days
          </div>
        </div>

        <Button
          onClick={logout}
          disabled={isLoading}
          className="w-full"
          href="/">
          Log out
        </Button>
      </div>
    </div>
  );
}
