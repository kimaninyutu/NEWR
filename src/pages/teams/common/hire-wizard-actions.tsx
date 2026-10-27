import Button from "@/components/shared/form/button";

interface HireWizardActionsProps {
  isFirstStep: boolean;
  isLastStep: boolean;
  isSubmitting: boolean;
  isSavingDraft: boolean;
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  compact?: boolean;
}
export default function HireWizardActions({
  isFirstStep,
  isLastStep,
  isSubmitting,
  isSavingDraft,
  onBack,
  onNext,
  onSaveDraft,
  compact = false,
}: HireWizardActionsProps) {
  const reviewClass = compact
    ? "h-9 min-w-0 flex-1 px-3 py-0 text-xs whitespace-nowrap"
    : "flex-1";
  return isLastStep ? (
    <>
      <Button
        onClick={onSaveDraft}
        disabled={isSavingDraft}
        className={reviewClass}
        color="WHITE"
      >
        {isSavingDraft ? "Saving..." : "Save as Draft"}
      </Button>
      <Button onClick={onNext} disabled={isSubmitting} className={reviewClass}>
        {isSubmitting ? "Submitting..." : "Send Onboarding Invite"}
      </Button>
    </>
  ) : (
    <>
      <Button onClick={onBack} className="flex-1" color="WHITE">
        {isFirstStep ? "Cancel" : "Back"}
      </Button>
      <Button onClick={onNext} className="flex-1">
        Continue
      </Button>
    </>
  );
}
