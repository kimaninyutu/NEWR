import type { BusinessState } from "@/utils/lib/store/business-store/businessSlice";

export function makeBusinessState(overrides: Partial<BusinessState> = {}): BusinessState {
  return {
    kybData: { owners: [] }, currentStep: 0,
    business_id: "test-business", kyc_status: "approved",
    onboarding_step: null, ...overrides,
  };
}
