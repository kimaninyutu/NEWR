import { z } from "zod";

export const signUpFormSchema = z
  .object({
    first_name: z.string().trim().min(2, "First name is required"),
    last_name: z.string().trim().min(2, "Last name is required"),
    full_name: z.string().optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "At least 1 upper case letter")
      .regex(/[a-z]/, "At least 1 lower case letter")
      .regex(/[0-9]/, "At least 1 number")
      .regex(
        /[!@#$%^&*(),.?":{}|<>]/,
        "At least 1 special character (e.g @ * # $ %)",
      ),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

export const signInFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z.string(),
});

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
});

export const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "At least 1 upper case letter")
      .regex(/[a-z]/, "At least 1 lower case letter")
      .regex(/[0-9]/, "At least 1 number")
      .regex(
        /[!@#$%^&*(),.?":{}|<>]/,
        "At least 1 special character (e.g @ * # $ %)",
      ),
    password_confirmation: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ["password_confirmation"],
    message: "Passwords do not match",
  });

export const changeEmailFormSchema = z
  .object({
    new_email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address"),

    confirm_email: z.string().min(1, "Please confirm your email address"),
  })
  .refine((data) => data.new_email === data.confirm_email, {
    path: ["confirm_email"],
    message: "Emails do not match",
  });

export const googleAuthSchema = z.object({
  token: z.string().min(1, "Google token is required"),
});

export type SignUpFormValues = z.infer<typeof signUpFormSchema>;
export type SignInFormValues = z.infer<typeof signInFormSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;
export type ChangeEmailFormValues = z.infer<typeof changeEmailFormSchema>;
export type GoogleAuthFormValues = z.infer<typeof googleAuthSchema>;
