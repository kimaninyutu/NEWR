import AuthLayout from "@/components/layout/auth-layout";
import { Link, useSearchParams } from "react-router";

const SessionExpiredPage = () => {
  const [params] = useSearchParams();
  const isIdle = params.get("reason") === "idle";

  return (
    <AuthLayout
      title={isIdle ? "Signed out for inactivity" : "Session expired"}
      message={
        isIdle
          ? "You were signed out because you were inactive for a while. For your security, please log back in to continue."
          : "Your session has expired. For your security, you’ve been logged out. Please log back in to continue."
      }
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

        <Link
          to="/auth/login"
          replace
          className="block mt-8 text-white py-3 rounded-md bg-[#3C329D] body-md-semibold text-center"
        >
          Log back in
        </Link>
      </div>
    </AuthLayout>
  );
};

export default SessionExpiredPage;
