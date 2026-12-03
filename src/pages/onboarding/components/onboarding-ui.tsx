import type { ReactNode } from "react";
import { cn } from "@/utils/utils";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";

const steps = ["employment", "compensation", "documentation", "review"] as const;

export function OnboardingShell({ title, subtitle, currentStep, children, onBack, onContinue, continueLabel = "Continue", continueDisabled = false }: { title: string; subtitle: string; currentStep: string; children: ReactNode; onBack?: () => void; onContinue?: () => void; continueLabel?: string; continueDisabled?: boolean; }) {
  return <div className="mx-auto w-full max-w-5xl space-y-6">
    <div><p className="body-sm font-medium text-(--color-text-active)">Onboarding</p><h1 className="h5 mt-1 text-(--color-text-heading)">{title}</h1><p className="body-sm mt-2 text-(--color-text-caption)">{subtitle}</p></div>
    <div className="flex flex-wrap gap-2 rounded-lg border border-[#EEEEF4] bg-white p-4 md:gap-6 md:p-5">{steps.map((step, index) => <div key={step} className="flex items-center gap-2"><span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold", step === currentStep ? "bg-[#3C329D] text-white" : index < steps.indexOf(currentStep as typeof steps[number]) ? "bg-[#CEFEC8] text-[#078900]" : "bg-[#EEEEF4] text-[#8B83A4]")}>{index + 1}</span><span className={cn("text-xs capitalize md:text-sm", step === currentStep ? "font-semibold text-[#363146]" : "text-[#8B83A4]")}>{step}</span></div>)}</div>
    {children}
    <div className="flex justify-between gap-3 border-t border-[#EEEEF4] pt-5"><Button color="WHITE" size="SMALL" onClick={onBack} disabled={!onBack}>Back</Button><Button size="SMALL" onClick={onContinue} disabled={continueDisabled}>{continueLabel}</Button></div>
  </div>;
}

export function SectionCard({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="space-y-5 rounded-lg border border-[#EEEEF4] bg-white p-4 md:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="body-md-semibold text-(--color-text-heading)">{title}</h2>{description && <p className="body-sm mt-1 text-(--color-text-caption)">{description}</p>}</div>{action}</div>{children}</section>;
}

export function EditableList<T extends { id: string }>({ items, emptyText, render, onEdit, onDelete }: { items: T[]; emptyText: string; render: (item: T) => ReactNode; onEdit: (item: T) => void; onDelete: (id: string) => void; }) {
  if (!items.length) return <p className="body-sm rounded border border-dashed border-[#DFDFEA] p-4 text-(--color-text-caption)">{emptyText}</p>;
  return <div className="divide-y divide-[#EEEEF4] rounded border border-[#EEEEF4]">{items.map(item => <div key={item.id} className="flex items-center justify-between gap-3 p-4">{render(item)}<div className="flex shrink-0 gap-3 text-sm"><button type="button" className="font-medium text-[#3C329D]" onClick={() => onEdit(item)}>Edit</button><button type="button" className="font-medium text-[#F04C4C]" onClick={() => onDelete(item.id)}>Delete</button></div></div>)}</div>;
}

export function AgreementPreviewModal({ open, agreement, onClose }: { open: boolean; agreement: { name: string; previewUrl?: string } | null; onClose: () => void }) {
  return <Modal isOpen={open} onClose={onClose} className="max-w-3xl"><div className="flex items-center justify-between border-b border-[#EEEEF4] p-5"><h2 className="body-md-semibold text-(--color-text-heading)">{agreement?.name ?? "Agreement preview"}</h2><button type="button" aria-label="Close preview" onClick={onClose} className="text-xl text-[#514A68]">×</button></div><div className="min-h-[360px] p-5">{agreement?.previewUrl ? <iframe title={agreement.name} src={agreement.previewUrl} className="h-[60vh] w-full rounded border border-[#EEEEF4]" /> : <div className="flex h-[320px] items-center justify-center rounded bg-[#F8FAFC] text-sm text-[#514A68]">Agreement preview will appear here when the document URL is returned.</div>}</div></Modal>;
}
