import { useState } from "react";
import { useNavigate } from "react-router";
import { useHireDetails } from "../teams/hooks/use-hire-details";
import { hiringService } from "@/api/services/hiring.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { getInviteBlockedReason } from "./onboarding-status";
export function useOnboardingDetails(id?: string) {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const { hire, loading, businessId } = useHireDetails(id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSendInvitation = async () => {
    if (!hire || getInviteBlockedReason(hire)) return;
    setIsSubmitting(true);
    try {
      await hiringService.sendInvitation(hire.hire_id, businessId);
      showSuccess(`Invitation sent to ${hire.full_name}.`);
      navigate(teamRoutes.onboarding);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return { hire, loading, isSubmitting, handleSendInvitation };
}
