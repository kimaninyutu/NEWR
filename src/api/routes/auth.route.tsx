import { AUTH_ROUTES } from "@/pages/auth/auth-routes";
import PublicRoute from "./public-route";
import { Outlet } from "react-router";
import SessionExpiredPage from "@/pages/auth/feedbacks/session-expired";

export const authRoute = [
  {
    path: "/session-expired",
    element: (
      <PublicRoute>
        <SessionExpiredPage />
      </PublicRoute>
    ),
  },
  {
    path: "auth",
    element: (
      <PublicRoute>
        <Outlet />
      </PublicRoute>
    ),
    children: AUTH_ROUTES,
  },
];
