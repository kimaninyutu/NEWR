import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import { FAKE_ONBOARDING_HIRES } from "@/data/onboarding-fake-data";
import { AddInviteStep } from "./components/add-invite-step";
import { SelfOnboardingStep } from "./components/self-onboarding-step";
import { DocumentsCheckStep } from "./components/documents-check-step";
import { ContractAgreementStep } from "./components/contract-agreement-step";
import { ActivateStep } from "./components/activate-step";

const STEPS = [
  "Add & Invite",
  "Self Onboarding",
  "Documents Check",
  "Contract Agreement",
  "Activate",
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const OnboardingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const hire = FAKE_ONBOARDING_HIRES.find((h) => h.id === id);
  const [step, setStep] = useState(hire?.currentStep ?? 1);

  useDocumentTitle(`Rolla Business - Onboarding`);

  if (!hire) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3.5">
        <img src="/assets/teams-icon.svg"/>
        <h5 className="h5">Hire details not found</h5>

        <button
          onClick={() => navigate("/onboarding")}
          className="button cursor-pointer flex items-center gap-2">
            <ArrowLeft color="#FFFF"/>
          Back to Onboarding
        </button>
      </div>
    );
  }

  const badge = step === 1 ? "Draft" : "Invite Sent";

  const renderStep = () => {
    switch (step) {
      case 1:
        return <AddInviteStep hire={hire} onComplete={() => setStep(2)} />;
      case 2:
        return <SelfOnboardingStep hire={hire} />;
      case 3:
        return <DocumentsCheckStep />;
      case 4:
        return (
          <ContractAgreementStep hire={hire} onActivate={() => setStep(5)} />
        );
      case 5:
        return (
          <ActivateStep hire={hire} onDone={() => navigate("/onboarding")} />
        );
      default:
        return <AddInviteStep hire={hire} onComplete={() => setStep(2)} />;
    }
  };

  return (
    <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
      <button
        onClick={() => navigate("/onboarding")}
        className="flex items-center gap-2 text-sm font-medium text-[#363146] mb-6 cursor-pointer">
        <ArrowLeft /> Back
      </button>

      <div className="flex items-center gap-14 mb-8 mx-auto ">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12  shrink-0 rounded-full bg-[#EEEEF4] flex items-center justify-center text-sm font-semibold text-[#363146]">
            {getInitials(hire.name)}
          </div>
          <div className="flexCol items-center gap-2">
            <h1 className="h6 font-semibold text-(--color-text-heading)">
              {hire.name}
            </h1>
            <p className="body-md text-(--color-text-body) mt-1">
              {hire.jobTitle}
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-end gap-2">
          <span
            className={`w-fit flex  text-[10px] font-medium px-2 py-0.5 rounded ${
              badge === "Draft"
                ? "bg-[#EEEEF4] text-[#363146]"
                : "bg-[#EEFFEB] text-[#078900]"
            }`}>
            {badge}
          </span>
          <p className="text-sm text-[#514A68] mt-0.5">
            Start Date: {hire.startDate}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mx-auto mb-10">
        {STEPS.map((label, index) => {
          const isCurrent = index === step - 1;
          const isCompleted = index < step - 1;
          return (
            <div key={label} className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                    isCompleted || isCurrent
                      ? "bg-[#3C329D] text-white"
                      : "bg-[#EAEAF2] text-[#8B83A4]"
                  }`}>
                  {isCompleted ? <CheckIcon /> : index + 1}
                </div>
                <span
                  className={`text-xs whitespace-nowrap hidden sm:inline ${
                    isCurrent || isCompleted
                      ? "font-semibold text-[#3C329D]"
                      : "text-[#8B83A4]"
                  }`}>
                  {label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`h-[1.5px] w-4 md:w-8 ${
                    isCompleted ? "bg-[#3C329D]" : "bg-[#DFDFEA]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="max-w-2xl mx-auto">{renderStep()}</div>
    </div>
  );
};

export default OnboardingDetails;
