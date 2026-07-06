import Button from "@/components/shared/form/button";

const PaymentSuccess = () => {
  return (
    <div className="text-center text-[#1D1A27] py-4 px-4 mx-2 md:mx-0">
      <h2 className="h5 text-(--color-text-heading) text-start">
        Transaction Submitted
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

      <p className="body-md text-(--color-text-body) text-start w-full max-w-[388px] mb-8">
        Your transaction has been received and is being processed. You don't
        need to do anything else. We'll notify you and send a payment receipt
        once it's complete.
      </p>

      <Button
        className="w-full"
        onClick={() => {
          // Typically closes the tab or navigates away. For now we just refresh or go home
          window.location.href = "/";
        }}>
        Done
      </Button>
    </div>
  );
};

export default PaymentSuccess;
