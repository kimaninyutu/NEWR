import { cn } from "@/utils/utils";
import Button from "./form/button";

interface SuccessModalProps {
  message: string;
  title: string;
  onClose: () => void;
  isOpen: boolean;
  buttonText?: string;
  className?: string;
}

const SuccessModal = ({
  message,
  title,
  onClose,
  buttonText = "Done",
  className = "",
}: SuccessModalProps) => {
  return (
    <div className={cn("p-8 flex flex-col items-center text-center max-w-sm mx-auto", className)}>
      {/* Visual Success Indicator */}
      <div className="relative mb-8 mt-4">
        {/* Animated Background Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-green-50 rounded-full animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-green-100/50 rounded-full animate-pulse delay-75"></div>
        
        {/* Core Success Icon */}
        <div className="relative w-16 h-16 bg-[#4ADE80] rounded-full flex items-center justify-center shadow-lg shadow-green-200 z-10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      </div>

      <div className="space-y-3 mb-10">
        <h2 className="text-2xl font-bold text-[#1D1A27]">
          {title}
        </h2>
        <p className="body-sm text-(--color-text-caption) leading-relaxed">
          {message}
        </p>
      </div>

      <Button
        onClick={onClose}
        className="w-full py-4 bg-[#3C329D] hover:bg-[#342b8a] transition-all rounded-xl font-semibold shadow-md shadow-indigo-100"
      >
        {buttonText}
      </Button>
    </div>
  );
};

export default SuccessModal;
