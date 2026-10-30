import type { Hire } from "@/utils/lib/types/hiring.types";
import type { SigningDetails } from "../../../common/hire-signature";
import Button from "@/components/shared/form/button";
import { SpinnerIcon } from "@/components/shared/icons";
import { useHirePdf } from "../../../hooks/use-hire-pdf";
import ContractSigningStep from "./contract-signing-step";

export interface RollaAddendumStepProps {
  hire: Hire | null;
  businessId: string;
  companyName?: string;
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onSign: (details: SigningDetails) => Promise<void>;
  onDone: () => void;
}

export default function RollaAddendumStep(props: RollaAddendumStepProps) {
  const { hire, refreshing, onRefresh, onDone } = props;
  if (hire?.required_action === "sign_addendum")
    return <IssuedAddendum {...props} hire={hire} />;
  const invited =
    !!hire &&
    ["invited", "onboarding", "pending_review", "active"].includes(hire.status);
  return (
    <section className="mx-auto max-w-xl space-y-5 rounded bg-white p-8 text-(--color-text-body) text-center">
      <h2 className="body-lg-semibold">
        {invited ? "Onboarding invitation sent" : "Waiting for Rolla’s quote"}
      </h2>
      <p className="body-sm">
        {invited
          ? "The employee can continue their onboarding from the invitation email."
          : "Your hire has been submitted. Rolla will prepare the employment costs and service addendum. You’ll receive an email when it is ready to review and sign."}
      </p>
      <div className="flex gap-4">
        {!invited && (
          <Button onClick={() => void onRefresh()} disabled={refreshing}>
            {refreshing ? "Checking…" : "Check for Quote"}
          </Button>
        )}
        <Button color="WHITE" onClick={onDone}>
          Back to Onboarding
        </Button>
      </div>
    </section>
  );
}

function IssuedAddendum({
  hire,
  businessId,
  companyName,
  onSign,
  onDone,
}: RollaAddendumStepProps & { hire: Hire }) {
  const pdf = useHirePdf(hire.hire_id, businessId, "addendum");
  if (pdf.loading)
    return (
      <div role="status" className="flex min-h-64 items-center justify-center">
        <SpinnerIcon />
        <span className="sr-only">Loading service addendum</span>
      </div>
    );
  if (pdf.error && !pdf.url)
    return (
      <div role="alert" className="space-y-4 bg-white p-6">
        <p>{pdf.error}</p>
        <Button onClick={pdf.retry}>Try again</Button>
      </div>
    );
  return (
    <ContractSigningStep
      documentUrl={pdf.url!}
      companyName={companyName}
      onSign={(details) =>
        onSign({
          full_name: details.fullName,
          position: details.position,
          signature: details.signature,
          mode: details.mode,
        })
      }
      onDone={onDone}
    />
  );
}
