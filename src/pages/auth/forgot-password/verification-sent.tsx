import AuthLayout from "@/components/layout/auth-layout";
import Button from "@/components/shared/form/button";

const VerificationSentPage = () => {
  return (
    <AuthLayout
      message="A link has been sent to your email. "
      title="Verification Link Sent"
    >
      <div>
        <div className="flex justify-center my-8">
          <div className="relative flex items-center justify-center w-80 h-80">
            <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
            <div className="absolute w-70 h-70 rounded-full shadow-lg opacity-80"></div>
            <div className="absolute w-60 h-60 rounded-full shadow-lg"></div>

            <div className="relative w-40 h-40 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-20 w-20 text-white"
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
        </div>

        <div className="mt-8">
          <Button className="w-full" href="/auth/login">
            Go Back to Login
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerificationSentPage;
