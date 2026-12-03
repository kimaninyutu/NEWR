import { useState } from "react";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Button from "@/components/shared/form/button";
import { EditableList, OnboardingShell, SectionCard } from "../components/onboarding-ui";
import DocumentRow from "../components/document-row";
import type { Allowance, Contribution, Department, Deduction, OnboardingDocument } from "@/utils/lib/types/onboarding.types";

const id = () => `${Date.now()}-${Math.random()}`;
const initialDepartments: Department[] = [{ id: "finance", name: "Finance" }, { id: "operations", name: "Operations" }];

export default function EmployeeOnboardingPage() {
  useDocumentTitle("Rolla Business - Employee Onboarding");
  const [step, setStep] = useState("employment");
  const [jobTitle, setJobTitle] = useState("");
  const [departments, setDepartments] = useState(initialDepartments);
  const [departmentId, setDepartmentId] = useState("");
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [deductions, setDeductions] = useState<Deduction[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [documents, setDocuments] = useState<OnboardingDocument[]>([]);
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");

  const addDepartment = () => { const name = newName.trim(); if (!name) return; const department = { id: id(), name }; setDepartments(current => [...current, department]); setDepartmentId(department.id); setNewName(""); };
  const addAllowance = () => { if (!newName.trim() || !newAmount) return; setAllowances(items => [...items, { id: id(), name: newName.trim(), amount: newAmount, currency: "CAD" }]); setNewName(""); setNewAmount(""); };
  const addDeduction = () => { if (!newName.trim() || !newAmount) return; setDeductions(items => [...items, { id: id(), name: newName.trim(), amount: newAmount, currency: "CAD" }]); setNewName(""); setNewAmount(""); };
  const editAmount = <T extends { id: string; name: string; amount: string }>(items: T[], setter: (items: T[]) => void, item: T) => { const amount = window.prompt(`Amount for ${item.name}`, item.amount); if (amount !== null && amount.trim()) setter(items.map(current => current.id === item.id ? { ...current, amount } : current)); };
  const addLinkedDocument = () => { if (!documentUrl.trim()) return; setDocuments(items => [...items, { id: id(), name: "Linked document", source: "link", url: documentUrl.trim(), action: "upload_signed_copy" }]); setDocumentUrl(""); };
  const canContinue = step !== "employment" || Boolean(jobTitle.trim());
  const next = () => { if (!canContinue) return; setStep(step === "employment" ? "compensation" : step === "compensation" ? "documentation" : "review"); };
  return <OnboardingShell title="Employee onboarding" subtitle="Complete the employee details and supporting documents." currentStep={step} onBack={() => setStep(step === "review" ? "documentation" : step === "documentation" ? "compensation" : "employment")} onContinue={next} continueDisabled={!canContinue} continueLabel={step === "review" ? "Finish onboarding" : "Continue"}>
    {step === "employment" && <SectionCard title="Employment details" description="Required fields are marked with an asterisk."><div className="grid gap-5 md:grid-cols-2"><Input name="job-title" label="Job title" value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Operations Manager" errorMessage={!jobTitle.trim() ? "Job title is required" : undefined} /><Select name="department" label="Department" value={departmentId} onChange={e => setDepartmentId(e.target.value)} options={departments.map(item => ({ value: item.id, label: item.name }))} /></div><div className="flex flex-wrap items-end gap-3 border-t border-[#EEEEF4] pt-5"><Input name="new-department" label="Add department" optional value={newName} onChange={e => setNewName(e.target.value)} placeholder="Department name" containerClassName="max-w-sm" /><Button size="SMALL" color="WHITE" onClick={addDepartment}>Add Department</Button></div></SectionCard>}
    {step === "compensation" && <div className="space-y-6"><SectionCard title="Additional allowances" description="Add or edit allowance names and amounts."><div className="grid gap-3 md:grid-cols-[1fr_180px_auto]"><Input name="allowance-name" label="Name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Transport allowance" /><Input name="allowance-amount" label="Amount" amount value={newAmount} onChange={e => setNewAmount(e.target.value)} placeholder="0.00" /><Button size="SMALL" className="self-end" onClick={addAllowance}>Add</Button></div><EditableList items={allowances} emptyText="No allowances added yet." render={item => <div><p className="body-sm-medium text-(--color-text-body)">{item.name}</p><p className="body-xs text-(--color-text-caption)">{item.currency} {item.amount}</p></div>} onEdit={item => editAmount(allowances, setAllowances, item)} onDelete={id => setAllowances(items => items.filter(item => item.id !== id))} /></SectionCard><SectionCard title="Deductions and contributions"><div className="grid gap-3 md:grid-cols-[1fr_180px_auto]"><Input name="deduction-name" label="Name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Pension" /><Input name="deduction-amount" label="Amount" amount value={newAmount} onChange={e => setNewAmount(e.target.value)} placeholder="0.00" /><Button size="SMALL" className="self-end" onClick={addDeduction}>Add</Button></div><EditableList items={deductions} emptyText="No deductions added yet." render={item => <div><p className="body-sm-medium text-(--color-text-body)">{item.name}</p><p className="body-xs text-(--color-text-caption)">{item.currency} {item.amount}</p></div>} onEdit={item => editAmount(deductions, setDeductions, item)} onDelete={id => setDeductions(items => items.filter(item => item.id !== id))} /><div className="mt-5 border-t border-[#EEEEF4] pt-5"><EditableList items={contributions} emptyText="No contributions added yet." render={item => <div><p className="body-sm-medium text-(--color-text-body)">{item.name}</p><p className="body-xs text-(--color-text-caption)">{item.currency} {item.amount}</p></div>} onEdit={item => editAmount(contributions, setContributions, item)} onDelete={id => setContributions(items => items.filter(item => item.id !== id))} /></div></SectionCard></div>}
    {step === "documentation" && <SectionCard title="Documentation" description="Linked documents can require a signed-copy upload."><div className="flex flex-wrap items-end gap-3"><Input name="document-url" label="External PDF URL" value={documentUrl} onChange={e => setDocumentUrl(e.target.value)} placeholder="https://example.com/document.pdf" containerClassName="min-w-[280px] flex-1" /><Button size="SMALL" onClick={addLinkedDocument}>Add document</Button></div>{documents.map(document => <DocumentRow key={document.id} document={document} onPreview={() => document.url && window.open(document.url, "_blank", "noopener,noreferrer")} onDelete={() => setDocuments(items => items.filter(item => item.id !== document.id))} />)}</SectionCard>}
    {step === "review" && <SectionCard title="Review employee onboarding" description="Review the details before completing onboarding."><div className="grid gap-4 text-sm text-[#363146] md:grid-cols-2"><p><strong>Job title:</strong> {jobTitle}</p><p><strong>Department:</strong> {departments.find(item => item.id === departmentId)?.name || "Not selected"}</p><p><strong>Allowances:</strong> {allowances.length}</p><p><strong>Deductions:</strong> {deductions.length}</p><p><strong>Documents:</strong> {documents.length}</p></div></SectionCard>}
  </OnboardingShell>;
}
