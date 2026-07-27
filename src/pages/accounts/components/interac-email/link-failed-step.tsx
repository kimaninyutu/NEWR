import Button from "@/components/shared/form/button";

interface LinkFailedStepProps {
  message?: string;
  onCancel: () => void;
  onTryAgain: () => void;
}

const LinkFailedStep = ({ message, onCancel, onTryAgain }: LinkFailedStepProps) => {
  return (
    <div className="bg-white rounded w-[380px] p-6">
      <h2 className="h6 text-(--color-text-heading) mb-6">Unable to Link Email</h2>

      <div className="flex justify-center mb-6">
        <div className="relative flex items-center justify-center w-32 h-32">
          <div className="absolute w-full h-full rounded-full bg-[#FDE9E7]/40" />
          <div className="absolute w-24 h-24 rounded-full bg-[#FDE9E7]/70" />
          <div className="relative w-16 h-16 bg-[#F04C4C] rounded-full flex items-center justify-center z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>
      </div>

      <p className="body-sm text-(--color-text-body) text-center">
        {message ||
          "We couldn't verify this email for Interac transfers. Please check the email address and try again."}
      </p>

      <div className="flex gap-3 pt-8">
        <Button color="WHITE" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={onTryAgain}>
          Try Again
        </Button>
      </div>
    </div>
  );
};

export default LinkFailedStep;
