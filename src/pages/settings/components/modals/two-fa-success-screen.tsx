import Button from "@/components/shared/form/button";

interface TwoFaSuccessScreenProps {
  message: string;
  onDone: () => void;
}

const TwoFaSuccessScreen = ({ message, onDone }: TwoFaSuccessScreenProps) => {
  return (
    <div className="px-6 pb-6 space-y-6 text-center">
      <div className="flex justify-center my-6">
        <div className="relative flex items-center justify-center w-40 h-40">
          <div className="absolute w-full h-full rounded-full bg-green-50 opacity-20 animate-ping"></div>
          <div className="absolute w-32 h-32 rounded-full bg-green-50 opacity-40"></div>
          <div className="absolute w-24 h-24 rounded-full bg-green-100 opacity-60"></div>

          <div className="relative w-16 h-16 bg-[#4ADE80] rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-white"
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
      <p className="body-sm text-(--color-text-body) text-start">{message}</p>
      <Button onClick={onDone} className="w-full" size="SMALL">
        Done
      </Button>
    </div>
  );
};

export default TwoFaSuccessScreen;
