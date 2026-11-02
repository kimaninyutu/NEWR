import type {
  HireStatus,
  HireRequiredAction,
} from "@/utils/lib/types/hiring.types";

export type OnboardingFilter = "all" | "true" | "false";

export const STATUS_OPTIONS: { label: string; value: HireStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
];

export const ONBOARDING_OPTIONS: { label: string; value: OnboardingFilter }[] =
  [
    { label: "All", value: "all" },
    { label: "Completed", value: "true" },
    { label: "Incomplete", value: "false" },
  ];

export interface HireFilterValues {
  status: HireStatus | "all";
  onboarding: OnboardingFilter;
  requiredAction: HireRequiredAction | "all";
}

export const EMPTY_HIRE_FILTERS: HireFilterValues = {
  status: "all",
  onboarding: "all",
  requiredAction: "all",
};
