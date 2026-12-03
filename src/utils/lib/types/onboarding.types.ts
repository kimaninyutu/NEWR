export type ContractorType = "individual" | "business";
export type OnboardingStep = "employment" | "compensation" | "documentation" | "review";

export interface Department { id: string; name: string; }
export interface Allowance { id: string; name: string; amount: string; currency: string; }
export interface Deduction { id: string; name: string; amount: string; currency: string; }
export interface Contribution { id: string; name: string; amount: string; currency: string; }
export interface WorkingSchedule { days: string[]; startTime: string; endTime: string; }
export interface OnboardingDocument { id: string; name: string; source: "upload" | "link"; url?: string; action: "acknowledge" | "upload_signed_copy"; }
export interface Agreement { id: string; name: string; previewUrl?: string; }

export interface EmployeeOnboardingDraft {
    jobTitle: string;
    departmentId: string;
    allowances: Allowance[];
    deductions: Deduction[];
    contributions: Contribution[];
    documents: OnboardingDocument[];
}

export interface ContractorOnboardingDraft {
    contractorType: ContractorType;
    jobTitle: string;
    workingSchedule: WorkingSchedule;
    documents: OnboardingDocument[];
    agreement: Agreement | null;
}
