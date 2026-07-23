import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface LinkSuccessStepProps {
  onDone: () => void;
}

const LinkSuccessStep = ({ onDone }: LinkSuccessStepProps) => {
  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-6">
        <h2 className="h6 text-(--color-text-heading)">Interac Email Submitted</h2>
        <button type="button" onClick={onDone} className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>

      <div className="flex justify-center mb-6">
        <div className="relative flex items-center justify-center w-32 h-32">
          <div className="absolute w-full h-full rounded-full bg-[#E7F6ED]/40" />
          <div className="absolute w-24 h-24 rounded-full bg-[#E7F6ED]/70" />
          <div className="relative w-16 h-16 bg-[#69F0AE] rounded-full flex items-center justify-center z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      </div>

      <p className="body-sm text-(--color-text-body)">
        Your Interac email has been submitted and is pending review. You&rsquo;d be
        notified once the review is complete.
      </p>

      <div className="pt-8">
        <Button className="w-full" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
};

export default LinkSuccessStep;
