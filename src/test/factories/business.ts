import type { BusinessState } from "@/utils/lib/store/business-store/businessSlice";

export function makeBusinessState(overrides: Partial<BusinessState> = {}): BusinessState {
  return {
    kybData: { owners: [], documents: [] }, currentStep: 0,
    business_id: "test-business", kyc_status: "approved",
    blaaiz_kyc_status: "VERIFIED", ...overrides,
  };
}
