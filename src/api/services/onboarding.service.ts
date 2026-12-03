import { apiService } from "@/utils/lib/api";
import type { Allowance, Agreement, Contribution, Department, Deduction, OnboardingDocument, WorkingSchedule } from "@/utils/lib/types/onboarding.types";

export const onboardingService = {
    listDepartments: () => apiService.get<Department[]>("/onboarding/departments"),
    createDepartment: (name: string) => apiService.post<Department>("/onboarding/departments", { name }),
    updateDepartment: (id: string, name: string) => apiService.patch<Department>(`/onboarding/departments/${id}`, { name }),
    updateAllowance: (employeeId: string, allowance: Allowance) => apiService.put<Allowance>(`/employees/${employeeId}/allowances/${allowance.id}`, allowance),
    updateDeduction: (employeeId: string, deduction: Deduction) => apiService.put<Deduction>(`/employees/${employeeId}/deductions/${deduction.id}`, deduction),
    updateContribution: (employeeId: string, contribution: Contribution) => apiService.put<Contribution>(`/employees/${employeeId}/contributions/${contribution.id}`, contribution),
    registerDocument: (subjectId: string, document: OnboardingDocument) => apiService.post<OnboardingDocument>(`/onboarding/${subjectId}/documents`, document),
    updateWorkingSchedule: (contractorId: string, schedule: WorkingSchedule) => apiService.put<WorkingSchedule>(`/contractors/${contractorId}/working-schedule`, schedule),
    getStandardAgreement: (contractorType: string) => apiService.get<Agreement>(`/contractors/agreements/standard?type=${contractorType}`),
};
