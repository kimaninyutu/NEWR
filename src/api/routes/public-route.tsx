import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";

const   PublicRoute = ({ children }: { children: ReactNode }) => {
  const { token } = useSelector((state: RootState) => state.auth);

  if (token) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;
