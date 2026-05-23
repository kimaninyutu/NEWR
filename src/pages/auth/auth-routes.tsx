import KybPage from "../kyb/kyb-page";
import KybReviewPage from "../kyb/kyb-review-page";
import PasswordResetSuccess from "./feedbacks/password-reset-success";
import VerificationFailedPage from "./feedbacks/verification-failed";
import VerificationSentPage from "./feedbacks/verification-success";
import ForgotPasswordPage from "./forgot-password/forgot-password-page";
import LoginPage from "./login/login-page";
import ResetPasswordPage from "./reset-password/reset-password-page";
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
  {
    path: "forgot-password",
    element: <ForgotPasswordPage />,
  },
  {
    path: "reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "verification-success",
    element: <VerificationSentPage />,
  },
  {
    path: "verification-failed",
    element: <VerificationFailedPage />,
  },
  {
    path: "reset-success",
    element: <PasswordResetSuccess />,
  },
  {
    path: "kyb",
    element: <KybPage />,
  },
  {
    path: "kyb-review",
    element: <KybReviewPage />,
  },
];
