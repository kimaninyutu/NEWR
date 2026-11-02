import { useRef, useState } from "react";
import { useHireDetails } from "../teams/hooks/use-hire-details";
import { hiringService } from "@/api/services/hiring.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { getInviteBlockedReason } from "./onboarding-status";
import type { GetHireResponse, Hire } from "@/utils/lib/types/hiring.types";

export function useOnboardingDetails(id?: string) {
  const { showSuccess, showError } = useToast();
  const details = useHireDetails(id);
  const { hire, businessId, replaceHire } = details;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showActivated, setShowActivated] = useState(false);
  const busy = useRef(false);

  async function run(
    action: () => Promise<{ data: GetHireResponse }>,
    success: string,
    propagate = false,
  ) {
    if (busy.current) return;
    busy.current = true;
    setIsSubmitting(true);
    try {
      const { data } = await action();
      replaceHire(data.data.hire);
      // Mutation responses may omit live document links. Hydrate the detail view.
      try {
        const fresh = await hiringService.getHire(
          data.data.hire.hire_id,
          businessId,
        );
        replaceHire(fresh.data.data.hire);
      } catch {
        /* The saved state is already displayed. */
      }
      showSuccess(success);
    } catch (error) {
      if (hire) {
        try {
          const fresh = await hiringService.getHire(hire.hire_id, businessId);
          replaceHire(fresh.data.data.hire);
        } catch {
          /* Preserve the action error. */
        }
      }
      if (propagate) throw error;
      showError(getErrorMessage(error));
    } finally {
      busy.current = false;
      setIsSubmitting(false);
    }
  }

  const handleSendInvitation = async () => {
    if (!hire || getInviteBlockedReason(hire)) return;
    await run(
      () => hiringService.sendInvitation(hire.hire_id, businessId),
      "Onboarding invitation sent.",
    );
  };
  const handleReminder = async () => {
    if (!hire || !["invited", "onboarding"].includes(hire.status)) return;
    await run(
      () => hiringService.sendReminder(hire.hire_id, businessId),
      "Reminder sent.",
    );
  };
  const handleReview = async (
    documentId: string,
    decision: "approved" | "rejected",
    note?: string,
  ) => {
    if (
      !hire ||
      hire.review.reviewer !== "business" ||
      hire.required_action !== "review_documents"
    )
      throw new Error(
        "This hire is not available for business document review.",
      );
    await run(
      () =>
        hiringService.reviewDocuments(
          hire.hire_id,
          { document_ids: [documentId], decision, note },
          businessId,
        ),
      decision === "approved" ? "Document approved." : "Document rejected.",
      true,
    );
  };
  const handleActivate = async () => {
    if (!hire || hire.required_action !== "activate" || busy.current) return;
    busy.current = true;
    setIsSubmitting(true);
    try {
      const { data } = await hiringService.activateHire(
        hire.hire_id,
        businessId,
      );
      replaceHire(data.data.hire);
      setShowActivated(true);
    } catch (error) {
      try {
        const { data } = await hiringService.getHire(hire.hire_id, businessId);
        replaceHire(data.data.hire);
        if (data.data.hire.status === "active") {
          setShowActivated(true);
          return;
        }
      } catch {
        /* Preserve the activation error. */
      }
      showError(getErrorMessage(error));
    } finally {
      busy.current = false;
      setIsSubmitting(false);
    }
  };
  return {
    ...details,
    isSubmitting,
    showActivated,
    setShowActivated,
    handleSendInvitation,
    handleReminder,
    handleReview,
    handleActivate,
    onCancelled: (cancelled: Hire) => {
      replaceHire(cancelled);
      showSuccess("Hire cancelled.");
    },
  };
}
