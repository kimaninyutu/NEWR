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
    <div className={cn("p-8 max-w-sm mx-auto", className)}>
      <h2 className="body-lg-semibold text-(--color-text-heading) mb-4">
        {title}
      </h2>

      <div className="flex justify-center my-8">
        <div className="relative flex items-center justify-center w-60 h-60">
          <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
          <div className="absolute w-50 h-50 rounded-full shadow-lg opacity-80"></div>
          <div className="absolute w-40 h-40 rounded-full shadow-lg"></div>

          <div className="relative w-20 h-20 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
      </div>

      <p className="body-sm text-(--color-text-body) leading-relaxed my-6">
        {message}
      </p>

      <Button
        onClick={onClose}
        className="w-full py-4 bg-[#3C329D] hover:bg-[#342b8a] transition-all rounded-xl font-semibold shadow-md shadow-indigo-100">
        {buttonText}
      </Button>
    </div>
  );
};

export default SuccessModal;
