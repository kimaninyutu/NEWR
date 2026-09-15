import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";

interface WalletFailedProps {
  currency: string;
  title?: string;
  handleRetry?: () => void;
  type: "rejected" | "failed";
}

const WalletFailed = ({
  title = " Verification failed",
  currency,
  handleRetry,
  type,
}: WalletFailedProps) => {
  const { closeModal } = useModal();

  return (
    <div>
      <div className="w-full flex justify-between items-center">
        <h2 className="body-lg font-semibold text-(--color-text-heading)">
          {title}
        </h2>
        <button type="button" onClick={closeModal} className="cursor-pointer">
          <CloseIcon color="#F04C4C" />
        </button>
      </div>
      <div className="flex justify-center my-4">
        <div className="relative flex items-center justify-center w-60 h-60">
          <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
          <div className="absolute w-50 h-50 rounded-full shadow-lg opacity-80"></div>
          <div className="absolute w-40 h-40 rounded-full shadow-lg"></div>

          <div className="relative w-20 h-20 bg-[#F04C4C] rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              width="50"
              height="50"
              viewBox="0 0 39 39"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M29.2495 9.75L9.74951 29.25M29.2495 29.25L9.74951 9.75"
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="5"
              />
            </svg>
          </div>
        </div>
      </div>
      <p className="body-sm text-(--color-text-body) text-start -mt-1">
        {type === "failed"
          ? `We couldn't check your ${currency} wallet verification status right now.
          Please try again.`
          : `We are unable to set up your ${currency} wallet at this time. Please
          Try again later.
        </p>`}
      </p>

      <div className="flex gap-3 px-6 pb-6">
        <Button color="WHITE" className="flex-1" onClick={closeModal}>
          Close
        </Button>
        <Button className="flex-1" onClick={handleRetry}>
          Try Again
        </Button>
      </div>
    </div>
  );
};

export default WalletFailed;
