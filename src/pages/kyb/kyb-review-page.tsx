import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import Button from "@/components/shared/form/button";
import { useLogout } from "@/utils/hooks/useLogout";
import { kybService } from "@/utils/lib/api";
import type { OnboardingProgressData } from "@/utils/lib/types/kyb.types";
import {
  setBusinessId,
  setBusinessStatusFields,
} from "@/utils/lib/store/business-store/businessSlice";

const POLL_INTERVAL_MS = 10_000;

type ReviewState = "in_review" | "awaiting_owners" | "action_required" | "declined";

function reviewState(progress: OnboardingProgressData): ReviewState {
  if (progress.current_step === "failed") return "declined";
  if (progress.kyb?.session_url) return "action_required";
  if (progress.kyb?.awaiting_key_people) return "awaiting_owners";
  return "in_review";
}

const COPY: Record<ReviewState, { title: string; subtitle: string; body: string }> = {
  in_review: {
    title: "Verification in Progress",
    subtitle: "Your business application is being reviewed by our verification team",
    body: "Thank you for submitting your details. We'll notify you as soon as your review is complete.",
  },
  awaiting_owners: {
    title: "Waiting on your owners",
    subtitle: "Each owner and director has been emailed a link to verify their identity",
    body: "Your verification continues as soon as everyone listed has completed their identity check. Ask them to check their inbox, including spam.",
  },
  action_required: {
    title: "Finish your verification",
    subtitle: "Your business verification isn't complete yet",
    body: "Continue where you left off to provide the remaining information or documents.",
  },
  declined: {
    title: "Verification unsuccessful",
    subtitle: "We couldn't verify your business",
    body: "Your business didn't pass verification. Contact support if you believe this is a mistake.",
  },
};

export default function KybReviewPage() {
  const { logout, isLoading } = useLogout();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [state, setState] = useState<ReviewState>("in_review");
  const [sessionUrl, setSessionUrl] = useState<string | null>(null);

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
                onboarding_step: progress.current_step,
              }),
            );
            if (progress.current_step === "approved") {
              if (intervalRef.current) clearInterval(intervalRef.current);
              navigate("/", { replace: true });
              return;
            }
            setState(reviewState(progress));
            setSessionUrl(progress.kyb?.session_url ?? null);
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

  const copy = COPY[state];

  return (
    <div className="auth-background">
      <div className="bg-white rounded-xl p-8 w-full md:max-w-[537px]">
        <div className="flex items-center justify-center mb-7">
          <img src="/assets/Logo 1.svg" alt="Logo" />
        </div>

        <h2 className="body-md-semibold text-[#1D1A27] mb-1">{copy.title}</h2>
        <p className="text-base text-(--color-text-caption) mb-7">{copy.subtitle}</p>

        <div className="flex justify-center mb-7">
          <img src="/assets/reviewing-img.png" alt="Reviewing" />
        </div>

        <p className="text-base text-(--color-text-caption) mb-7">{copy.body}</p>

        {state === "in_review" && (
          <div className="bg-[#F9F9F9] rounded-[10px] px-6 py-3 mb-7">
            <p className="text-sm font-semibold text-[#1D1A27] mb-1">
              Estimated completion time
            </p>
            <div className="flex items-center gap-2 text-sm text-(--color-text-body)">
              <span className="w-1.5 h-1.5 rounded-full bg-(--color-text-body) flex-shrink-0"></span>
              3 - 5 Working Days
            </div>
          </div>
        )}

        {sessionUrl && (
          <Button
            className="w-full mb-3"
            onClick={() => window.location.assign(sessionUrl)}>
            Continue verification
          </Button>
        )}

        <Button
          onClick={logout}
          disabled={isLoading}
          variant={sessionUrl ? "SECONDARY" : undefined}
          className="w-full"
          href="/">
          Log out
        </Button>
      </div>
    </div>
  );
}
