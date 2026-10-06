
import PasswordResetSuccess from "./forgot-password/password-reset-success";
import VerificationFailedPage from "./forgot-password/verification-failed";
import VerificationSentPage from "./forgot-password/verification-sent";
import ForgotPasswordPage from "./forgot-password/forgot-password-page";
import LoginPage from "./login/login-page";
import LoginTwoFaPage from "./login/login-two-fa";
import ResetPasswordPage from "./reset-password/reset-password-page";
import SignUpPage from "./sign-up/signup-page";
import VerifyConfirm from "./sign-up/verify-confirm";
import VerifyEmailPage from "./verify-email/verify-email";
import VerificationSuccess from "./feedbacks/verification-success";

import SessionExpiredPage from "./feedbacks/session-expired";

export const AUTH_ROUTES = [
  {
    path: "session-expired",
    element: <SessionExpiredPage />,
  },
  {
    path: "login",
    element: <LoginPage />,
  },
  {
    path: "login/2fa",
    element: <LoginTwoFaPage />,
  },
  {
    path: "signup",
    element: <SignUpPage />,
  },
  {
    path: "verify-email",
    element: <VerifyConfirm />,
  },
  {
    path: "verify-email/:token",
    element: <VerifyEmailPage />,
  },
  {
    path: "forgot-password",
    element: <ForgotPasswordPage />,
  },
  {
    path: "reset-password/:token",
    element: <ResetPasswordPage />,
  },
  {
    path: "verification-sent",
    element: <VerificationSentPage />,
  },
  {
    path: "verification-failed",
    element: <VerificationFailedPage />,
  },
  {
    path: "verification-success",
    element: <VerificationSuccess />,
  },
  {
    path: "reset-success",
    element: <PasswordResetSuccess />,
  },
];
