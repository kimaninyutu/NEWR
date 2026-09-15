import Button from "@/components/shared/form/button";

interface ConfirmEmailStepProps {
  email: string;
  submitting: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

const ConfirmEmailStep = ({
  email,
  submitting,
  onBack,
  onConfirm,
}: ConfirmEmailStepProps) => {
  return (
    <div className="bg-white rounded w-[380px] p-6">
      <h2 className="h6 text-(--color-text-heading) mb-4">Confirm Email</h2>

      <p className="body-md my-4 text-(--color-text-caption)">
        We&rsquo;ll send a six-digit confirmation code to the email below. Make
        sure it is correct and is not tied to an existing Interac e-Transfer
        account.
      </p>
      <p className="body-sm font-semibold text-(--color-text-body) mt-2">
        {email}
      </p>

      <div className="flex gap-3 pt-8">
        <Button
          color="WHITE"
          className="flex-1"
          onClick={onBack}
          disabled={submitting}>
          Back
        </Button>
        <Button className="flex-1" onClick={onConfirm} disabled={submitting}>
          {submitting ? "Confirming…" : "Confirm"}
        </Button>
      </div>
    </div>
  );
};

export default ConfirmEmailStep;
