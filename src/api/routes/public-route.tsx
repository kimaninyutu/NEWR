import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import { getRedirect } from "@/utils/lib/auth-redirect";

const   PublicRoute = ({ children }: { children: ReactNode }) => {
  const { token } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  if (token) {
    // Return to the page the user was on before their session expired.
    return <Navigate to={getRedirect(location.search)} replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;
