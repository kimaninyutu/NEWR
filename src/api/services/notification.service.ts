import { apiService } from "@/utils/lib/api";
import type { NotificationsListData } from "@/utils/lib/types/notification.types";

export interface NotificationsListResponse {
  status: "success" | "error";
  message: string;
  data: NotificationsListData;
}

export interface MarkNotificationsReadResponse {
  status: "success" | "error";
  message: string;
  data: undefined;
}

export interface ListNotificationsQuery {
  page?: number;
  limit?: number;
}

// See b2b-account-settings-frontend.md. These belong to the logged-in
// person, not the active business — no businessId in the path. There is no
// delete endpoint: read state (mark-read) is the only mutation the backend
// supports on a notification.
export const notificationService = {
  list: (query: ListNotificationsQuery = {}) =>
    apiService.get<NotificationsListResponse>("/notifications", {
      params: { page: query.page ?? 1, limit: query.limit ?? 20 },
    }),

  // Omit notification_id to mark every one of this login's notifications read.
  markRead: (data: { notification_id?: string } = {}) =>
    apiService.patch<MarkNotificationsReadResponse>(
      "/notifications/mark-read",
      data,
    ),
};
