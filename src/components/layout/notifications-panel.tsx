import { useEffect, useState } from "react";
import useRequest from "@/api/hooks/useRequest";
import { notificationService } from "@/api/services/notification.service";
import type { NotificationItem } from "@/utils/lib/types/notification.types";

interface NotificationsPanelProps {
  onUnreadCountChange: (count: number) => void;
}

const NotificationRow = ({
  notification,
  onRead,
}: {
  notification: NotificationItem;
  onRead: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => !notification.read && onRead(notification.notification_id)}
    className="w-full flex items-start gap-2 px-4 py-3 text-left  transition-colors">
    <span
      className={`mt-5 w-2 h-2 rounded-full shrink-0 ${
        notification.read ? "bg-transparent" : "bg-[#07A745]"
      }`}
    />
    <div className="min-w-0 border-b-[0.5px] py-4 border-[#EEEEF4] ">
      <p className="body-sm font-semibold text-(--color-text-body) truncate">
        {notification.title}
      </p>
      <p className="text-xs text-(--color-text-body) mt-0.5 line-clamp-2">
        {notification.body}
      </p>
    </div>
  </button>
);

const NotificationsPanel = ({
  onUnreadCountChange,
}: NotificationsPanelProps) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const {
    queryFn: fetchNotifications,
    loading,
    error,
  } = useRequest(notificationService.list, "");
  const { queryFn: markRead } = useRequest(notificationService.markRead, "");

  useEffect(() => {
    fetchNotifications(
      { page: 1, limit: 20 },
      {
        onSuccess: (data) => {
          setNotifications(data.results);
          setUnreadCount(data.pagination.unread_count);
          onUnreadCountChange(data.pagination.unread_count);
        },
      },
    );
  }, [fetchNotifications, onUnreadCountChange]);

  const handleReadOne = (notificationId: string) => {
    const target = notifications.find(
      (n) => n.notification_id === notificationId,
    );
    if (!target || target.read) return;

    markRead(
      { notification_id: notificationId },
      {
        onSuccess: () => {
          setNotifications((prev) =>
            prev.map((n) =>
              n.notification_id === notificationId ? { ...n, read: true } : n,
            ),
          );
          setUnreadCount((prev) => {
            const next = Math.max(0, prev - 1);
            onUnreadCountChange(next);
            return next;
          });
        },
      },
    );
  };

  const handleMarkAllRead = () => {
    markRead(
      {},
      {
        onSuccess: () => {
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          setUnreadCount(0);
          onUnreadCountChange(0);
        },
      },
    );
  };

  const hasUnread = unreadCount > 0;

  return (
    <div className="w-80 max-w-[436px] flex flex-col rounded bg-white shadow-xl border border-[#EEEEF4]">
      <div className="flex items-center justify-center px-4 pt-5">
        <h3 className="body font-semibold text-(--color-text-heading)">
          Notifications
        </h3>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {loading && (
          <p className="body-xs text-(--color-text-caption) text-center py-6">
            Notifications loading...
          </p>
        )}

        {!loading && error && (
          <p className="body-xs text-(--color-text-caption) text-center py-6">
            Failed to load notifications.
          </p>
        )}

        {!loading && !error && notifications.length === 0 && (
          <p className="body-xs text-(--color-text-caption) text-center py-6">
            No notifications yet.
          </p>
        )}

        {!loading &&
          !error &&
          notifications.map((notification) => (
            <NotificationRow
              key={notification.notification_id}
              notification={notification}
              onRead={handleReadOne}
            />
          ))}
      </div>

      {hasUnread && (
        <div className="flex justify-end px-4 py-4 shrink-0">
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="body-xs-semibold text-[#3C329D]">
            Mark as Read
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;
