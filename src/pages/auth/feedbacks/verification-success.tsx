import AuthLayout from "@/components/layout/auth-layout";
import Button from "@/components/shared/form/button";

const VerificationSentPage = () => {
  return (
    <AuthLayout
      message="A link has been set to your email. "
      title="Verification Link Sent"
    >
      <div>
        <div className="flex justify-center my-4">
          <div className="relative flex items-center justify-center w-40 h-40">
            <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
            <div className="absolute w-32 h-32 rounded-full shadow-lg opacity-80"></div>
            <div className="absolute w-24 h-24 rounded-full shadow-lg"></div>

            <div className="relative w-16 h-16 bg-[#4ADE80] rounded-full flex items-center justify-center shadow-sm z-10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="3"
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
