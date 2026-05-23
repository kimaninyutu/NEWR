import { AUTH_ROUTES } from "@/pages/auth/auth-routes";

export const authRoute = [
  {
    path: "auth",
    children: AUTH_ROUTES,
  },
];
