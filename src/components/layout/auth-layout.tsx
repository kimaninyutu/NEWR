import React from "react";
import { Link, useNavigate } from "react-router";
import { CircleArrowIcon } from "../shared/icons";

type LayoutProps = {
  children: React.ReactNode;
  type?: "login" | "signup" | "forgot-pass";
  title: string;
  message: string;
  hrefUrl?: string;
  hrefName?: string;
  hrefMessage?: string;
};

const AuthLayout = ({
  children,
  type,
  title,
  message,
  hrefMessage,
  hrefName,
  hrefUrl,
}: LayoutProps) => {
  const navigate = useNavigate();
  return (
    <div className="auth-background py-8">
      <div className="w-full md:w-[507px] bg-white border border-[#EEEEF4] rounded-lg p-10 mx-[20px]">
        <div className="flex items-center justify-center ">
          <img src="/assets/Logo 1.svg" alt="logo" />
        </div>
        <div className="py-8">
          <div className="flex items-center gap-2">
            {type === "forgot-pass" && (
              <div
                onClick={() => {
                  navigate(-1);
                }}
                className="cursor-pointer">
                <CircleArrowIcon />
              </div>
            )}
            <h1 className="h5 text-[#1D1A27] mb-1">{title}</h1>
          </div>
          <p className="body-md text-[#363146]">{message}</p>
        </div>
        {children}

        {(type === "login" || type === "signup") && (
          <div className="flex items-center justify-center border-t border-[#EEEEF4] rounded">
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-6 cursor-pointer">
              <span className="text-base font-semibold text-[#363146]">
                {type === "login"
                  ? "Log in with Google"
                  : "Sign up with Google"}
              </span>
              <img src="/assets/google.svg" alt="google icon"/>
            </button>
          </div>
        )}

        <div className="">
          {type === "signup" && (
            <p className="body-xs text-[#514A68] text-center">
              By signing up, you agree to our Terms of Service, confirm that all
              information provided is accurate, and acknowledge our Privacy
              Policy
            </p>
          )}
          <div className="flex items-center justify-center gap-2 mt-5">
            <p className="body-md text-[#514A68]">
              {hrefMessage}{" "}
              <Link
                to={hrefUrl || "#"}
                className="font-semibold text-[#1D1A27]">
                {hrefName}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
