import LoginPage from "./login/login-page";
import SignUpPage from "./sign-up/signup-page";

export const AUTH_ROUTES = [
  {
    path: "login",
    element: <LoginPage />,
  },
  {
    path: "signup",
    element: <SignUpPage />,
  },
];
