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
  nextLabel?: string;
  nextInvalid?: boolean;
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
  nextLabel,
  nextInvalid = false,
}: HireWizardActionsProps) {
  const reviewClass = compact
    ? "h-9 min-w-0 flex-1 px-3 py-0 text-xs whitespace-nowrap"
    : "flex-1";
  return isLastStep ? (
    <div className="flex w-full items-center gap-6">
      <Button
        onClick={onSaveDraft}
        disabled={isSavingDraft || isSubmitting}
        className={reviewClass}
        color="WHITE"
      >
        {isSavingDraft ? "Saving..." : "Save as Draft"}
      </Button>
      <Button
        onClick={onNext}
        disabled={isSubmitting || isSavingDraft}
        className={reviewClass}
      >
        {isSubmitting
          ? "Please wait…"
          : (nextLabel ?? "Send Onboarding Invite")}
      </Button>
    </div>
  ) : (
    <div className="flex w-full items-center gap-6">
      <Button
        onClick={onBack}
        disabled={isSubmitting || isSavingDraft}
        className="flex-1"
        color="WHITE"
      >
        {isFirstStep ? "Cancel" : "Back"}
      </Button>
      <Button
        onClick={onNext}
        disabled={isSubmitting || isSavingDraft}
        className={`flex-1 ${nextInvalid ? "bg-[#B42318] text-white hover:bg-[#8F1D14]" : ""}`}
        aria-invalid={nextInvalid}
      >
        {isSubmitting ? "Please wait…" : (nextLabel ?? "Continue")}
      </Button>
    </div>
  );
}
