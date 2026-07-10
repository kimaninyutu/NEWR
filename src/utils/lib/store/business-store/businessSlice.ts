import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { KybFullType } from "../../form-validation/kyb-validation";

export interface BusinessState {
  kybData: Partial<KybFullType>;
  currentStep: number;
  business_id: string | null;
  kyc_status: "pending" | "approved" | "failed" | null;
  blaaiz_kyc_status: "PENDING" | "PROCESSING" | "VERIFIED" | "REJECTED" | null;
}

const initialState: BusinessState = {
  kybData: {
    owners: [],
    documents: [],
  },
  currentStep: 0,
  business_id: null,
  kyc_status: null,
  blaaiz_kyc_status: null,
};

const businessSlice = createSlice({
  name: "business",
  initialState,
  reducers: {
    setKybData: (state, action: PayloadAction<Partial<KybFullType>>) => {
      state.kybData = { ...state.kybData, ...action.payload };
    },
    setKybStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    setBusinessStatusFields: (
      state,
      action: PayloadAction<{
        kyc_status: BusinessState["kyc_status"];
        blaaiz_kyc_status: BusinessState["blaaiz_kyc_status"];
      }>,
    ) => {
      state.kyc_status = action.payload.kyc_status;
      state.blaaiz_kyc_status = action.payload.blaaiz_kyc_status;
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

export const selectBlaaizKycStatus = (state: { business: BusinessState }) =>
  state.business.blaaiz_kyc_status;

export default businessSlice.reducer;
