export type NotificationType =
  | "login_successful"
  | "login_failed"
  | "password_changed"
  | "account_locked"
  | "deposit_completed"
  | "deposit_failed"
  | "withdrawal_completed"
  | "withdrawal_failed"
  | "swap_completed"
  | "account_suspended"
  | (string & {});

export interface NotificationItem {
  notification_id: string;
  user_id: string;
  business_id: string | null;
  type: NotificationType;
  title: string;
  body: string;
  transaction_id: string | null;
  read: boolean;
  read_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface NotificationsPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  unread_count: number;
}

export interface NotificationsListData {
  results: NotificationItem[];
  pagination: NotificationsPagination;
}
