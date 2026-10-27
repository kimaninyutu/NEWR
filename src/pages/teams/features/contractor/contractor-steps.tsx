import type { HireWizardStep } from "../../common/hire-wizard-progress";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import PersonalDetailsStep from "./components/personal-details-step";
import ContractDetailsStep from "./components/contract-details-step";
import PaymentStep from "./components/payment-step";
import ComplianceStep from "./components/compliance-step";
import ReviewStep from "./components/review-step";

export const getContractorSteps = (
  contractorType: ContractorType,
): HireWizardStep<ContractorFullType>[] => [
  {
    id: "personal",
    label: "Personal Details",
    title: "Personal Details",
    sub: "Add basic information to create their profile",
    width: "max-w-[584px]",
    fields: ["full_name", "email", "phone", "country", "state", "city"],
    content: <PersonalDetailsStep contractorType={contractorType} />,
  },
  {
    id: "contract",
    label: "Contract Details",
    title: "Contract Details",
    sub: "Enter the job-related information for this contractor.",
    width: "max-w-[584px]",
    fields: [
      "job_title",
      "job_description",
      "department",
      "manager_name",
      "engagement_type",
      "project_name",
      "expected_completion_date",
      "start_date",
      "end_date",
      "working_hours_per_week",
      "working_days",
      "daily_start_time",
      "daily_end_time",
    ],
    content: <ContractDetailsStep />,
  },
  {
    id: "payment",
    label: "Payment",
    title: "Payment",
    sub: "Manage contractor rates, stipends, and bonuses",
    width: "max-w-[584px]",
    fields: [
      "rate_type",
      "pay_rate",
      "pay_rate_currency",
      "pay_frequency",
      "payment_due",
      "first_payment_date",
      "custom_payment_amount",
      "devices",
    ],
    content: <PaymentStep />,
  },
  {
    id: "compliance",
    label: "Compliance",
    title: "Compliance Documents",
    sub: "Ensure compliance by uploading contractor agreements, and other required documents.",
    width: "max-w-[584px]",
    fields: [
      "contract_agreement_file",
      "additional_documents",
      "additional_documents_file",
    ],
    content: <ComplianceStep />,
  },
  {
    id: "review",
    label: "Review",
    title: "Contract Review",
    sub: "Review contract terms and agreements to ensure accuracy",
    width: "max-w-[700px]",
    fields: [],
    content: <ReviewStep contractorType={contractorType} />,
  },
];
