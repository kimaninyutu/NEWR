import React from "react";
import { Link } from "react-router";

type LayoutProps = {
  children: React.ReactNode;
  type: "login" | "signup";
};

const AuthLayout = ({ children, type }: LayoutProps) => {
  return (
    <div className="auth-background py-8">
      <div className="w-full md:w-[507px] bg-white border border-[#EEEEF4] rounded-lg p-10 mx-[20px]">
        <div className="flex items-center justify-center ">
          <img src="/assets/Logo 1.svg" alt="logo" />
        </div>
        <div className="py-8">
          {type === "login" ? (
            <>
              <h1 className="h5 text-[#1D1A27]">Log In</h1>
              <p className="body-md text-[#363146]">
                Welcome back, enter your details to login
              </p>
            </>
          ) : (
            <>
              <h1 className="h5 text-[#1D1A27]">Sign Up</h1>
              <p className="body-md text-[#363146]">
                Enter your personal data to create your account
              </p>
            </>
          )}
        </div>
        {children}

        <div className="flex items-center justify-center border-t border-[#EEEEF4] rounded">
          <button className="flex items-center justify-center gap-2 py-6 cursor-pointer">
            <span className="text-base font-semibold text-[#363146]">
              Sign up with Google
            </span>
            <img src="/assets/google.svg" />
          </button>
        </div>
        <div className="">
          {type === "signup" && (
            <p className="body-xs text-[#514A68] text-center">
              By signing up, you agree to our Terms of Service, confirm that all
              information provided is accurate, and acknowledge our Privacy
              Policy
            </p>
          )}
          <div className="flex items-center justify-center gap-2 mt-5">
            {type === "login" ? (
              <p className="body-md text-[#514A68]">
                Don’t have an account?{" "}
                <Link
                  to="/auth/signup"
                  className="font-semibold text-[#1D1A27]"
                >
                  Sign Up
                </Link>
              </p>
            ) : (
              <p className="body-md text-[#514A68]">
                Already have an account?{" "}
                <Link to="/auth/login" className="font-semibold text-[#1D1A27]">
                  Log In
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
