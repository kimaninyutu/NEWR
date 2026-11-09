import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { format, isValid, parseISO } from "date-fns";
import {
  teamRoutes,
  getPendingHireFormPath,
} from "@/utils/lib/hiring-navigation";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import Button from "@/components/shared/form/button";
import SuccessModal from "@/components/shared/success-modal";
import HiringFormProvider from "../teams/common/hiring-form-provider";
import HirePdfPreview from "../teams/common/hire-pdf-preview";
import { useHiringMetadata } from "../teams/hooks/hiring-form-context";
import { getHireInitials } from "../teams/common/hire-display";
import { useOnboardingDetails } from "./use-onboarding-details";
import {
  canCancelHire,
  canRemindHire,
  getInviteBlockedReason,
  onboardingStepIndex,
  statusColor,
} from "./onboarding-status";
import { AddInviteStep } from "./components/add-invite-step";
import { DocumentsCheckStep } from "./components/documents-check-step";
import { EmployeeDocumentsCheckStep } from "./components/employee-documents-check-step";
import CancelHireDialog from "./components/cancel-hire-dialog";

function OnboardingDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const metadata = useHiringMetadata();
  const {
    hire,
    loading,
    error,
    refetch,
    businessId,
    isSubmitting,
    handleSendInvitation,
    handleReminder,
    handleReview,
    handleActivate,
    showActivated,
    setShowActivated,
    onCancelled,
  } = useOnboardingDetails(id);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  useDocumentTitle("Rolla Business - Onboarding");

  if (loading)
    return (
      <div role="status" className="mx-auto max-w-2xl space-y-3 p-8">
        <span className="sr-only">Loading onboarding details</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded bg-(--color-secondary)"
          />
        ))}
      </div>
    );
  if (!hire)
    return (
      <div role="alert" className="space-y-4 p-8 text-center">
        <p>{error || "Hire details not found"}</p>
        <Button onClick={refetch}>Try again</Button>
        <Button color="WHITE" onClick={() => navigate(teamRoutes.onboarding)}>
          Back to Onboarding
        </Button>
      </div>
    );
  const pendingPath = getPendingHireFormPath(hire);
  if (pendingPath) return <Navigate to={pendingPath} replace />;

  const direct = hire.category === "direct_employee";
  const steps = direct
    ? ["Add & Invite", "Self Onboarding", "Documents Check", "Activate"]
    : [
      "Add & Invite",
      "Self Onboarding",
      "Documents Check",
      "Contract Agreement",
      "Activate",
    ];
  const currentStep = onboardingStepIndex(hire);
  const activeStep = selectedStep ?? currentStep;
  const maxStep =
    hire.required_action === "activate" ? steps.length - 1 : currentStep;
  const label =
    metadata.statuses.find((item) => item.key === hire.status)?.label ??
    hire.status;
  const terminal = ["active", "cancelled", "terminated"].includes(hire.status);
  const canReview =
    hire.required_action === "review_documents" &&
    hire.review.reviewer === "business";
  const canActivate = hire.required_action === "activate";
  const date = hire.start_date ? parseISO(hire.start_date) : undefined;
  const finish = () => {
    setShowActivated(false);
    navigate(teamRoutes.list);
  };

  return (
    <div className="min-h-screen w-full bg-[#F9F9FB] px-4 py-6 text-(--color-text-body)">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(teamRoutes.onboarding)}
          className="flex items-center gap-2 body-sm"
        >
          <ArrowLeft />
          Back
        </button>
        <div className="flex gap-4">
          <Button
            size="SMALL"
            color="WHITE"
            onClick={refetch}
            disabled={isSubmitting}
          >
            Refresh
          </Button>
          {canCancelHire(hire) && (
            <Button
              size="SMALL"
              color="WHITE"
              onClick={() => setCancelOpen(true)}
              disabled={isSubmitting}
              className="bg-(--color-text-error) text-white"
            >
              Cancel Hire
            </Button>
          )}
        </div>
      </div>
      <header className="mb-8 flex flex-wrap items-center gap-6 sm:gap-14">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-(--color-secondary)">
            {getHireInitials(hire.full_name)}
          </div>
          <div>
            <h1 className="h6">{hire.full_name}</h1>
            <p className="mt-1 body-md">{hire.job_title}</p>
          </div>
        </div>
        <div>
          <span className={`body-xs font-semibold ${statusColor(hire.status)}`}>
            {label}
          </span>
          <p className="mt-1 body-sm">
            Start Date:{" "}
            {date && isValid(date) ? format(date, "dd/MM/yyyy") : "—"}
          </p>
        </div>
      </header>
      <nav
        aria-label="Onboarding progress"
        className="mb-10 flex items-center justify-between gap-3 overflow-x-auto pb-2"
      >
        {steps.map((step, index) => (
          <button
            key={step}
            type="button"
            disabled={
              isSubmitting ||
              index > maxStep ||
              (terminal && hire.status !== "active")
            }
            onClick={() => setSelectedStep(index)}
            aria-current={index === activeStep ? "step" : undefined}
            className="flex items-center gap-2 text-xs disabled:cursor-default"
          >
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${index <= currentStep ? "bg-(--color-text-active) text-white" : "bg-(--color-secondary) text-(--color-text-caption)"}`}
            >
              {index < currentStep || hire.status === "active" ? (
                <CheckIcon />
              ) : (
                index + 1
              )}
            </span>
            <span className="whitespace-nowrap">{step}</span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`ml-2 h-[1.5px] w-4 md:w-8 ${index < currentStep ? "bg-(--color-text-active)" : "bg-(--color-primary)"}`}
              />
            )}
          </button>
        ))}
      </nav>
      <div
        className={`mx-auto ${activeStep === 2 && direct ? "max-w-3xl" : "max-w-2xl"}`}
      >
        {terminal &&
          (hire.status !== "active" ||
            selectedStep === null ||
            activeStep === steps.length - 1) ? (
          <section className="space-y-4 rounded bg-white p-6 flex flex-col items-center">
            <h2 className="body-lg-semibold">{label}</h2>
            {hire.cancellation_reason && <p>{hire.cancellation_reason}</p>}
            {hire.termination_reason && <p>{hire.termination_reason}</p>}
            <Button
            size="SMALL"
              onClick={() =>
                navigate(
                  hire.status === "active"
                    ? teamRoutes.list
                    : teamRoutes.onboarding,
                )
              }
            >
              {hire.status === "active" ? "View Team" : "Back to Onboarding"}
            </Button>
          </section>
        ) : activeStep === 0 ? (
          <AddInviteStep
            hire={hire}
            onComplete={() => void handleSendInvitation()}
            isSubmitting={isSubmitting}
            disabledReason={getInviteBlockedReason(hire)}
          />
        ) : activeStep === 1 ? (
          <section className="space-y-5 rounded bg-white p-8 text-center flex items-center flex-col">
            <h2 className="body-lg-semibold">Self Onboarding</h2>
            <p>
              {hire.status === "invited"
                ? "Waiting for the employee to accept their invitation."
                : ["pending_review", "active"].includes(hire.status)
                  ? "The worker has submitted their onboarding details."
                  : "The worker is completing their onboarding details."}
            </p>
            {canRemindHire(hire) && (
              <Button
                disabled={isSubmitting}
                onClick={() => void handleReminder()}
              >
                {isSubmitting ? "Sending…" : "Send Reminder"}
              </Button>
            )}
          </section>
        ) : activeStep === 2 ? (
          <>
            <p className="mb-5 text-center body-xs">
              {hire.review.documents.approved} approved ·{" "}
              {hire.review.documents.pending} pending ·{" "}
              {hire.review.documents.rejected} rejected
            </p>
            {hire.review.reviewer === "business" ? (
              <EmployeeDocumentsCheckStep
                employeeName={hire.full_name ?? "the employee"}
                documents={(hire.submitted_documents ?? []).map((document) => ({
                  id: document.document_id,
                  title: document.title,
                  uploadedAt: document.created_at,
                  contentType: document.content_type,
                  viewUrl: document.download_url,
                  downloadUrl: document.download_url,
                  status: document.review_status,
                  reviewNote: document.review_note,
                }))}
                onApprove={
                  canReview
                    ? async (documentId) => {
                      setSelectedStep(2);
                      await handleReview(documentId, "approved");
                    }
                    : undefined
                }
                onReject={
                  canReview
                    ? async (documentId, reason) => {
                      setSelectedStep(2);
                      await handleReview(documentId, "rejected", reason);
                    }
                    : undefined
                }
                canActivate={canActivate}
                onActivate={() => void handleActivate()}
                isSubmitting={isSubmitting}
              />
            ) : canActivate ? (
              <section className="space-y-5 bg-white p-8 flex flex-col items-center">
                <h2 className="body-lg-semibold">Documents approved</h2>
                <Button onClick={() => setSelectedStep(3)}>
                  Review Agreement
                </Button>
              </section>
            ) : (
              <DocumentsCheckStep
                waitingForWorker={hire.review.documents.rejected > 0}
              />
            )}
          </>
        ) : !direct && activeStep === 3 ? (
          <section className="space-y-5 rounded bg-white p-8 text-center">
            <h2 className="body-lg-semibold">Contract Agreement</h2>
            <p className="text-(--color-text-caption) text-sm">
              Review the executed agreement before activating this contract.
            </p>
            <div className="flex items-center justify-center  space-x-4">

              <Button
                color="WHITE"
                onClick={() => setPreview(true)}
                disabled={
                  !hire.agreement?.pdf_available && !hire.agreement?.document
                }
              >
                Preview Agreement
              </Button>
              <Button
                onClick={() => setSelectedStep(4)}
                disabled={!canActivate || isSubmitting}
              >
                Continue
              </Button>
            </div>
          </section>
        ) : (
          <section className="space-y-5 rounded bg-white p-8 text-center flex flex-col items-center">
            <h2 className="body-lg-semibold">Activate Contract</h2>
            <p className="text-(--color-text-caption) text-sm">
              The required documents have been approved. Activate this hire to
              add them to your Team.
            </p>
            <Button
              onClick={() => void handleActivate()}
              disabled={!canActivate || isSubmitting}
            >
              {isSubmitting ? "Activating…" : "Activate Contract"}
            </Button>
          </section>
        )}
      </div>
      {cancelOpen && (
        <CancelHireDialog
          hire={hire}
          businessId={businessId}
          onClose={() => setCancelOpen(false)}
          onCancelled={(cancelled) => {
            onCancelled(cancelled);
            setCancelOpen(false);
            setSelectedStep(null);
          }}
        />
      )}
      {preview && (
        <HirePdfPreview
          hireId={hire.hire_id}
          businessId={businessId}
          kind={hire.agreement?.type === "upload" ? "upload" : "agreement"}
          onClose={() => setPreview(false)}
        />
      )}
      {showActivated && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Contract Activated"
        >
          <SuccessModal
            isOpen
            className="w-full rounded-lg bg-white shadow-xl"
            title="Contract Activated"
            message={`${hire.full_name ?? "The hire"} has been added to your Team.`}
            onClose={finish}
          />
        </div>
      )}
    </div>
  );
}

export default function OnboardingDetails() {
  const { id } = useParams();
  return (
    <HiringFormProvider loadingVariant="skeleton">
      <OnboardingDetailsContent key={id} />
    </HiringFormProvider>
  );
}
