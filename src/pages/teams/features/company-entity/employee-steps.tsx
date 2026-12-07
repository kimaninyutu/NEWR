import type { HireWizardStep } from "../../common/hire-wizard-progress";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import EmployeeDetailsStep from "./components/employee-details-step";
import EmploymentDetailsStep from "./components/employment-details-step";
import CompensationStep from "./components/compensation-step";
import DocumentsStep from "./components/documents-step";
import ReviewStep from "./components/review-step";
import type { HireDepartment } from "@/utils/lib/types/hiring.types";

export const getEmployeeSteps = (
  employmentEntity: "business" | "rolla",
  departmentOptions: HireDepartment[] = [],
  onDepartmentAdded?: (name: string) => Promise<HireDepartment | null>,
): HireWizardStep<EmployeeCompanyFullType>[] => [
  {
    id: "personal",
    label: "Personal Details",
    title: "Employee Details",
    sub: "Add basic information to create their profile",
    fields: [
      "full_name",
      "email",
      "phone",
      "nationality",
      "country",
      "state",
      "city",
    ],
    content: (
      <EmployeeDetailsStep showNationality={employmentEntity === "rolla"} />
    ),
  },
  {
    id: "employment",
    label: "Employment Details",
    title: "Employment Details",
    sub: "Enter the job-related information for this employee.",
    fields: [
      "job_title",
      "department",
      "department_id",
      "manager",
      "job_description",
      "employment_type",
      "start_date",
      "work_type",
      "employee_id",
      "working_hours_per_week",
      "working_days",
      "daily_start_time",
      "daily_end_time",
    ],
    content: (
      <EmploymentDetailsStep
        departments={departmentOptions}
        onDepartmentAdded={onDepartmentAdded}
      />
    ),
  },
  {
    id: "compensation",
    label: "Compensation",
    title: "Compensation",
    sub: "Manage employee salaries, allowances, bonuses, deductions.",
    fields: [
      "annual_salary",
      "salary_currency",
      "pay_frequency",
      "sign_up_bonus_enabled",
      "sign_up_bonus_amount",
      "fixed_allowances",
      "additional_allowances",
      "time_off_policy",
      "sick_leave",
      "annual_leave",
      "termination_notice",
      "probation_period",
      "compensation_type",
      "personal_leave",
      "maternity_paternity_leave",
      "maternity_leave",
      "paternity_leave",
      "parental_leave",
      "deductions",
      "devices",
      "dental_benefit_code",
    ],
    content: <CompensationStep />,
  },
  {
    id: "documents",
    label: "Documentation",
    title: "Documentation",
    sub: "Upload a document or add a link for the employee to download and sign.",
    fields: ["documents"],
    content: <DocumentsStep />,
  },
  {
    id: "review",
    label: "Review",
    title: "Contract Review",
    sub: "Review employment contracts, terms, and agreements to ensure accuracy",
    fields: [],
    content: <ReviewStep />,
  },
  ...(employmentEntity === "rolla"
    ? [
        {
          id: "addendum",
          label: "Addendum",
          title: "Service Engagement Addendum",
          sub: "Review Rolla’s quote and sign the service addendum",
          fields: [],
          content: null,
        },
      ]
    : []),
];
