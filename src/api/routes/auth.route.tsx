import { AUTH_ROUTES } from "@/pages/auth/auth-routes";
import PublicRoute from "./public-route";
import { Outlet } from "react-router";

export const authRoute = [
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
