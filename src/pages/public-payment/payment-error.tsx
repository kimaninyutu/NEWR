import Button from "@/components/shared/form/button";

const PaymentError = () => {
  return (
    <div className=" py-4 px-4">
      <h2 className="h6 text-(--color-text-heading) text-start">
        Something Went wrong
      </h2>
      <div>
        <div className="flex justify-center my-4">
          <div className="relative flex items-center justify-center w-50 h-50">
            <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
            <div className="absolute w-40 h-40 rounded-full shadow-lg opacity-80"></div>
            <div className="absolute w-30 h-30 rounded-full shadow-lg"></div>

            <div className="relative w-20 h-20 bg-[#F04C4C] rounded-full flex items-center justify-center shadow-sm z-10">
              <svg
                width="49"
                height="49"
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
        <Button
          className="w-full mt-8"
          onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    </div>
  );
};

export default PaymentError;
