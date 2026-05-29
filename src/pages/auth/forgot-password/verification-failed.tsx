import AuthLayout from "@/components/layout/auth-layout";
import { useNavigate } from "react-router";

const VerificationFailedPage = () => {
  const navigate = useNavigate();

  const backToLogin = () => {
    navigate("/auth/login");
  };
  return (
    <AuthLayout
      title="Link Expired"
      message="This email verification link has expired. Please request a new password reset."
    >
      <div>
        <div className="flex justify-center my-4">
          <div className="relative flex items-center justify-center w-80 h-80">
            <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
            <div className="absolute w-70 h-70 rounded-full shadow-lg opacity-80"></div>
            <div className="absolute w-60 h-60 rounded-full shadow-lg"></div>

            <div className="relative w-40 h-40 bg-[#F04C4C] rounded-full flex items-center justify-center shadow-sm z-10">
              <svg
                width="49"
                height="49"
                viewBox="0 0 39 39"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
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

        <div
          onClick={backToLogin}
          className="mt-8 text-[#3C329D]  body-md-semibold text-center cursor-pointer"
        >
          Back to login
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerificationFailedPage;
