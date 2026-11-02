import type { Hire, HireStatus } from "@/utils/lib/types/hiring.types";

export const canCancelHire = (hire: Hire) =>
  ["draft", "submitted", "invited", "onboarding", "pending_review"].includes(
    hire.status,
  );
export const canRemindHire = (hire: Hire) =>
  hire.status === "invited" || hire.status === "onboarding";
export const statusColor = (status: HireStatus) => {
  if (status === "active") return "text-(--color-text-success)";
  if (status === "cancelled" || status === "terminated")
    return "text-(--color-text-error)";
  if (status === "draft") return "text-(--color-text-caption)";
  return "text-(--color-text-active)";
};

export function onboardingStepIndex(hire: Hire) {
  if (hire.status === "active")
    return hire.category === "direct_employee" ? 3 : 4;
  switch (hire.required_action) {
    case "pending":
      return 1;
    case "review_documents":
    case "awaiting_rolla_review":
      return 2;
    case "activate":
      return 3;
    default:
      return 0;
  }
}

export const getInviteBlockedReason = (hire: Hire): string | null => {
  if (
    hire.status !== "submitted" ||
    hire.required_action !== "finish_and_invite"
  )
    return "This hire is not waiting for an initial invitation.";
  if (hire.employment_entity === "rolla")
    return "Review and sign Rolla’s service addendum to send the invitation.";
  if (
    hire.agreement?.type === "rolla_standard" &&
    !hire.agreement.client_signature
  )
    return "Sign the standard agreement before sending the invitation.";
  return null;
};
