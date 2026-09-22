import { apiService } from "@/utils/lib/api";
import type {
  NotificationPreferences,
  NotificationPreferencesPayload,
} from "@/utils/lib/types/settings.types";

export interface NotificationPreferencesResponse {
  status: "success" | "error";
  message: string;
  data: NotificationPreferences;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordResponse {
  status: "success" | "error";
  message: string;
  data: undefined;
}

export interface DeletionChallenge {
  verification_method: string;
  challenge_token: string;
  expires_at: string;
}

export interface DeletionChallengeResponse {
  status: "success" | "error";
  message: string;
  data: DeletionChallenge;
}

export interface ConfirmAccountDeletionPayload {
  code: string;
  challenge_token: string;
}

export interface ConfirmAccountDeletionResponse {
  status: "success" | "error";
  message: string;
  data: undefined;
}

// See b2b-account-settings-frontend.md. These belong to the logged-in
// person, not the active business, so there's no businessId in the path.
export const settingsService = {
  getNotificationPreferences: () =>
    apiService.get<NotificationPreferencesResponse>(
      "/notifications/preferences",
    ),

  updateNotificationPreferences: (data: NotificationPreferencesPayload) =>
    apiService.patch<NotificationPreferencesResponse>(
      "/notifications/preferences",
      data,
    ),

  changePassword: (data: ChangePasswordPayload) =>
    apiService.patch<ChangePasswordResponse>("/auth/change-password", data),

  // Deletes this login only — not the business, its wallets, or its
  // transaction history. Two-step challenge: request a code, then confirm it.
  requestAccountDeletion: () =>
    apiService.post<DeletionChallengeResponse>(
      "/auth/account/deletion-challenge",
      {},
    ),

  confirmAccountDeletion: (data: ConfirmAccountDeletionPayload) =>
    apiService.deleteWithBody<ConfirmAccountDeletionResponse>(
      "/auth/account",
      data,
      { skip401Redirect: true },
    ),
};
