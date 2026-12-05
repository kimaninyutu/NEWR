import type { HireWizardStep } from "../../common/hire-wizard-progress";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import PersonalDetailsStep from "./components/personal-details-step";
import ContractDetailsStep from "./components/contract-details-step";
import ReviewStep from "./components/review-step";
import ContractorPaymentStep from "./components/contractor-payment-step";
import AgreementStep from "./components/agreement-step";
import SignatureStep from "./components/signature-step";

export const getContractorSteps = (
  contractorType: ContractorType,
  hireId?: string | null,
): HireWizardStep<ContractorFullType>[] => [
  {
    id: "personal",
    label: "Personal Details",
    title:
      contractorType === "individual"
        ? "Contractor Details"
        : "Personal Details",
    sub: "Add basic information to create their profile",
    width: "max-w-[584px]",
    fields: [
      "full_name",
      "business_name",
      "email",
      "phone",
      "nationality",
      "country",
      "state",
      "city",
    ],
    content: <PersonalDetailsStep contractorType={contractorType} />,
  },
  {
    id: "contract",
    label: "Contract Details",
    title: "Contract Details",
    sub: "Enter the job-related information for this employee.",
    width: "max-w-[584px]",
    fields: [
      "job_title",
      "job_description",
      "department",
      "manager_name",
      "engagement_type",
      "project_name",
      "expected_completion_date",
      "notice_period",
      "start_date",
      "end_date",
      "working_hours_per_week",
      "working_days",
      "scheduled_working_days",
      "daily_start_time",
      "daily_end_time",
    ],
    content: <ContractDetailsStep />,
  },
  {
    id: "payment",
    label: "Payment",
    title: "Payment",
    sub: "Manage contractor rates and payment cycle",
    width: "max-w-[584px]",
    fields: [
      "rate_type",
      "payment_contract_type",
      "invoice_cycle",
      "pay_rate",
      "pay_rate_currency",
      "pay_frequency",
      "payment_due",
      "first_payment_date",
      "custom_payment_amount",
      "client_can_submit_work",
      "contractor_can_submit_work",
      "devices",
    ],
    content: <ContractorPaymentStep />,
  },
  {
    id: "compliance",
    label: "Agreement",
    title: "Agreement",
    sub: "Ensure compliance by uploading contractor agreements, and other required documents.",
    width: "max-w-[584px]",
    fields: [
      "contract_agreement_file",
      "agreement_type",
      "contract_name",
      "special_clause",
      "additional_documents",
      "additional_documents_file",
    ],
    content: <AgreementStep hireId={hireId} />,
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
  {
    id: "signature",
    label: "Signature",
    title: "Contract Review",
    sub: "Review contract terms and agreements to ensure accuracy",
    width: "max-w-[700px]",
    fields: ["agreement_signature"],
    content: <SignatureStep contractorType={contractorType} />,
  },
];
