import type {
  InteracEmailLinkData,
  ConfirmInteracEmailLinkResponse,
} from "@/api/services/wallet.service";

/**
 * There is no confirmed backend endpoint for linking an Interac email yet —
 * this mirrors the real request/OTP-confirm shape (walletService.requestInteracEmailLink /
 * confirmInteracEmailLink) so swapping to the real service later is a one-line import change.
 */

interface FakeApiResponse<T> {
  data: { status: "success"; message: string; data: T };
}

const fakeDelay = <T,>(data: T, ms = 600): Promise<FakeApiResponse<T>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ data: { status: "success", message: "", data } }), ms),
  );

export const fakeInteracEmailApi = {
  requestLink: (): Promise<FakeApiResponse<InteracEmailLinkData>> =>
    fakeDelay(
      { confirm_token: `fake-interac-token-${Date.now()}`, two_fa_method: "email" },
      700,
    ),

  confirmLink: (code: string): Promise<FakeApiResponse<ConfirmInteracEmailLinkResponse["data"]>> => {
    if (code === "000000") {
      return Promise.reject(new Error("We couldn't verify this email for Interac transfers."));
    }
    return fakeDelay({ status: "linked" }, 700);
  },

  resendOtp: (): Promise<FakeApiResponse<undefined>> => fakeDelay(undefined, 400),
};
