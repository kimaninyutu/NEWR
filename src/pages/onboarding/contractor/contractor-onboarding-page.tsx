import { useState } from "react";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { OnboardingShell, SectionCard, AgreementPreviewModal } from "../components/onboarding-ui";
import WorkingDaysPicker from "../components/working-days-picker";
import type { ContractorType, WorkingSchedule } from "@/utils/lib/types/onboarding.types";

export default function ContractorOnboardingPage() {
  useDocumentTitle("Rolla Business - Contractor Onboarding");
  const [step, setStep] = useState("employment");
  const [contractorType, setContractorType] = useState<ContractorType>("individual");
  const [jobTitle, setJobTitle] = useState("");
  const [schedule, setSchedule] = useState<WorkingSchedule>({ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], startTime: "09:00", endTime: "17:00" });
  const [previewOpen, setPreviewOpen] = useState(false);
  const agreement = { name: "Rolla Standard Agreement", previewUrl: undefined };
  const canContinue = step !== "employment" || Boolean(jobTitle.trim() && schedule.days.length);
  const next = () => { if (!canContinue) return; setStep(step === "employment" ? "documentation" : step === "documentation" ? "review" : "review"); };
  return <OnboardingShell title="Contractor onboarding" subtitle="Configure the contractor type, work schedule, and standard agreement." currentStep={step} onBack={() => setStep(step === "review" ? "documentation" : "employment")} onContinue={next} continueDisabled={!canContinue} continueLabel={step === "review" ? "Finish onboarding" : "Continue"}>
    {step === "employment" && <div className="space-y-6"><SectionCard title="Contractor details"><div className="grid gap-5 md:grid-cols-2"><Select name="contractor-type" label="Contractor type" value={contractorType} onChange={e => setContractorType(e.target.value as ContractorType)} options={[{ value: "individual", label: "Individual" }, { value: "business", label: "Business" }]} /><Input name="contractor-job-title" label="Role or job title" value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Consultant" errorMessage={!jobTitle.trim() ? "Role or job title is required" : undefined} /></div></SectionCard><SectionCard title="Working days" description="Select any combination of weekdays and configure working hours."><WorkingDaysPicker value={schedule} onChange={setSchedule} />{!schedule.days.length && <p className="text-xs text-[#F04C4C]">Select at least one working day.</p>}</SectionCard></div>}
    {step === "documentation" && <SectionCard title="Rolla Standard Agreement" description={`${contractorType === "business" ? "Business" : "Individual"} contractor agreement`}><div className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#EEEEF4] p-4"><div><p className="body-sm-medium text-(--color-text-body)">{agreement.name}</p><p className="body-xs mt-1 text-(--color-text-caption)">Preview the agreement before continuing.</p></div><button type="button" onClick={() => setPreviewOpen(true)} className="rounded bg-[#3C329D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#282170]">Preview</button></div><AgreementPreviewModal open={previewOpen} agreement={agreement} onClose={() => setPreviewOpen(false)} /></SectionCard>}
    {step === "review" && <SectionCard title="Review contractor onboarding"><div className="grid gap-4 text-sm text-[#363146] md:grid-cols-2"><p><strong>Type:</strong> {contractorType}</p><p><strong>Role:</strong> {jobTitle}</p><p><strong>Working days:</strong> {schedule.days.join(", ")}</p><p><strong>Hours:</strong> {schedule.startTime}–{schedule.endTime}</p></div></SectionCard>}
  </OnboardingShell>;
}
