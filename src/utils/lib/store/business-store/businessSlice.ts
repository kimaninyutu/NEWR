import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { KybFullType } from "../../form-validation/kyb-validation";
import type { OnboardingOwner, OnboardingStep } from "../../types/kyb.types";

// Owners come from Didit's verification, so they're read-only here.
export type KybData = Partial<KybFullType> & { owners?: OnboardingOwner[] };

export interface BusinessState {
  kybData: KybData;
  currentStep: number;
  business_id: string | null;
  kyc_status: "pending" | "approved" | "failed" | null;
  onboarding_step: OnboardingStep | null;
}

const initialState: BusinessState = {
  kybData: {
    owners: [],
  },
  currentStep: 0,
  business_id: null,
  kyc_status: null,
  onboarding_step: null,
};

const businessSlice = createSlice({
  name: "business",
  initialState,
  reducers: {
    setKybData: (state, action: PayloadAction<KybData>) => {
      state.kybData = { ...state.kybData, ...action.payload };
    },
    setKybStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    setBusinessStatusFields: (
      state,
      action: PayloadAction<{
        kyc_status: BusinessState["kyc_status"];
        onboarding_step: BusinessState["onboarding_step"];
      }>,
    ) => {
      state.kyc_status = action.payload.kyc_status;
      state.onboarding_step = action.payload.onboarding_step;
    },
    setBusinessId: (state, action: PayloadAction<string>) => {
      state.business_id = action.payload;
    },
    clearBusinessData: (state) => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setKybData,
  setKybStep,
  setBusinessStatusFields,
  setBusinessId,
  clearBusinessData,
} = businessSlice.actions;

export const selectKybData = (state: { business: BusinessState }) =>
  state.business.kybData;

export const selectKybStep = (state: { business: BusinessState }) =>
  state.business.currentStep;

export const selectBusinessId = (state: { business: BusinessState }) =>
  state.business.business_id;

export const selectKycStatus = (state: { business: BusinessState }) =>
  state.business.kyc_status;

export default businessSlice.reducer;
