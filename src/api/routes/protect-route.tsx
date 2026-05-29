import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";

const ProtectRoute = ({ children }: { children: ReactNode }) => {
  const { token } = useSelector((state: RootState) => state.auth);

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  return children;
};

export default ProtectRoute;
