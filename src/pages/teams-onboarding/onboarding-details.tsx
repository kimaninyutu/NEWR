import { getInviteBlockedReason } from "./onboarding-status";
import { useOnboardingDetails } from "./use-onboarding-details";
import { getHireInitials } from "../teams/common/hire-display";
import {
  teamRoutes,
  getPendingHireFormPath,
} from "@/utils/lib/hiring-navigation";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import { format, parseISO } from "date-fns";
import { AddInviteStep } from "./components/add-invite-step";
import { DocumentsCheckStep } from "./components/documents-check-step";
import { EmployeeDocumentsCheckStep } from "./components/employee-documents-check-step";

// Review and activation controls require backend endpoints before they can
// change a hire. Global employees and contractors retain the existing view.
const STANDARD_STEPS = [
  "Add & Invite",
  "Self Onboarding",
  "Documents Check",
  "Contract Agreement",
  "Activate",
];

const DIRECT_EMPLOYEE_STEPS = [
  "Add & Invite",
  "Self Onboarding",
  "Documents Check",
  "Activate",
];

const OnboardingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { hire, loading, isSubmitting, handleSendInvitation } =
    useOnboardingDetails(id);
  const [activeStep] = useState(0);

  useDocumentTitle(`Rolla Business - Onboarding`);

  if (loading) {
    return (
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <div className="max-w-2xl mx-auto space-y-3 mt-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 rounded bg-[#EEEEF4] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!hire) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3.5">
        <img src="/assets/teams-icon.svg" />
        <h5 className="h5">Hire details not found</h5>

        <button
          onClick={() => navigate(teamRoutes.onboarding)}
          className="button cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft color="#FFFF" />
          Back to Onboarding
        </button>
      </div>
    );
  }

  const pendingFormPath = getPendingHireFormPath(hire);
  if (pendingFormPath) return <Navigate to={pendingFormPath} replace />;

  const badge =
    hire.status === "draft"
      ? "Draft"
      : hire.invited_at
        ? "Invite Sent"
        : "Submitted";
  const isDirectEmployee = hire.category === "direct_employee";
  const steps = isDirectEmployee ? DIRECT_EMPLOYEE_STEPS : STANDARD_STEPS;
  const checkingDocuments = activeStep === 2;

  return (
    <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
      <button
        onClick={() => navigate(teamRoutes.onboarding)}
        className="flex items-center gap-2 text-sm font-medium text-[#363146] mb-6 cursor-pointer"
      >
        <ArrowLeft /> Back
      </button>

      <div className="flex flex-wrap items-center gap-6 sm:gap-14 mb-8 mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12  shrink-0 rounded-full bg-[#EEEEF4] flex items-center justify-center text-sm font-semibold text-[#363146]">
            {getHireInitials(hire.full_name)}
          </div>
          <div className="flexCol items-center gap-2">
            <h1 className="h6 font-semibold text-(--color-text-heading)">
              {hire.full_name}
            </h1>
            <p className="body-md text-(--color-text-body) mt-1">
              {hire.job_title}
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-end gap-2">
          <span
            className={`w-fit flex  text-[10px] font-medium px-2 py-0.5 rounded ${
              checkingDocuments && isDirectEmployee
                ? "bg-[#FFF0E1] text-[#8D6146]"
                : badge === "Draft"
                  ? "bg-[#EEEEF4] text-[#363146]"
                  : "bg-[#EEFFEB] text-[#078900]"
            }`}
          >
            {checkingDocuments && isDirectEmployee ? "Onboarding" : badge}
          </span>
          <p className="text-sm text-[#514A68] mt-0.5">
            Start Date:{" "}
            {hire.start_date
              ? format(
                  parseISO(hire.start_date),
                  checkingDocuments && isDirectEmployee
                    ? "do MMMM yyyy"
                    : "dd/MM/yyyy",
                )
              : "—"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mx-auto mb-10">
        {steps.map((label, index) => {
          const isCurrent = index === activeStep;
          const isCompleted = index < activeStep;
          return (
            <div key={label} className="flex items-center gap-2 md:gap-4">
              <div
                aria-current={isCurrent ? "step" : undefined}
                className="flex items-center gap-2"
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                    isCurrent || isCompleted
                      ? "bg-[#3C329D] text-white"
                      : "bg-[#EAEAF2] text-[#8B83A4]"
                  }`}
                >
                  {isCompleted ? <CheckIcon /> : index + 1}
                </div>
                <span
                  className={`text-xs whitespace-nowrap hidden sm:inline ${
                    isCurrent
                      ? "font-semibold text-[#3C329D]"
                      : isCompleted
                        ? "text-[#363146]"
                        : "text-[#8B83A4]"
                  }`}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-[1.5px] w-4 md:w-8 ${isCompleted ? "bg-[#3C329D]" : "bg-[#DFDFEA]"}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div
        className={`${checkingDocuments && isDirectEmployee ? "max-w-3xl" : "max-w-2xl"} mx-auto`}
      >
        {checkingDocuments ? (
          isDirectEmployee ? (
            <EmployeeDocumentsCheckStep
              key={hire.hire_id}
              employeeName={hire.full_name ?? "the employee"}
              documents={(hire.onboarding_documents ?? []).map((document) => ({
                id: document.document_id,
                title: document.title,
                uploadedAt: document.created_at,
                contentType: document.content_type,
                viewUrl:
                  document.source_type === "link"
                    ? document.url
                    : document.download_url,
                downloadUrl:
                  document.source_type === "upload"
                    ? document.download_url
                    : undefined,
              }))}
            />
          ) : (
            <DocumentsCheckStep />
          )
        ) : (
          <AddInviteStep
            hire={hire}
            onComplete={() => void handleSendInvitation()}
            isSubmitting={isSubmitting}
            disabledReason={getInviteBlockedReason(hire)}
          />
        )}
      </div>
    </div>
  );
};

export default OnboardingDetails;
