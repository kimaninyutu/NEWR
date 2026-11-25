import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import { currentPath, withRedirect } from "@/utils/lib/auth-redirect";

const ProtectRoute = ({ children }: { children: ReactNode }) => {
  const { token, sessionExpired } = useSelector(
    (state: RootState) => state.auth,
  );
  // Re-render on navigation. The redirect reads window.location: hire wizards
  // update the address bar (draft id and stage) without telling the router.
  useLocation();

  if (!token) {
    return (
      <Navigate
        to={withRedirect(
          sessionExpired ? "/session-expired" : "/auth/login",
          currentPath(),
        )}
        replace
      />
    );
  }

  return children;
};

export default ProtectRoute;
