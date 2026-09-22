import { useEffect, useState } from "react";
import Toggle from "@/components/shared/form/toggle";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { settingsService } from "@/api/services/settings.service";
import type { NotificationPreferences } from "@/utils/lib/types/settings.types";

interface NotificationRowProps {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const NotificationRow = ({
  title,
  description,
  checked,
  disabled,
  onChange,
}: NotificationRowProps) => (
  <div className="flex justify-between items-center px-6 py-4">
    <div>
      <p className="body-sm font-medium text-(--color-text-body)">{title}</p>
      <p className="body-xs text-(--color-text-caption) mt-0.5">{description}</p>
    </div>
    <Toggle checked={checked} disabled={disabled} onChange={onChange} />
  </div>
);

const SkeletonRow = () => (
  <div className="flex justify-between items-center px-6 py-4 animate-pulse">
    <div className="space-y-2">
      <div className="h-3.5 w-32 bg-gray-200 rounded" />
      <div className="h-3 w-56 bg-gray-100 rounded" />
    </div>
    <div className="h-6 w-11 bg-gray-200 rounded-full" />
  </div>
);

const NotificationsTab = () => {
  const { showSuccess, showError } = useToast();

  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [savedPreferences, setSavedPreferences] =
    useState<NotificationPreferences | null>(null);

  const {
    queryFn: fetchPreferences,
    loading: isLoading,
    error: loadError,
  } = useRequest(settingsService.getNotificationPreferences, "");

  const { queryFn: savePreferences, loading: isSaving } = useRequest(
    settingsService.updateNotificationPreferences,
    "",
  );

  useEffect(() => {
    fetchPreferences(undefined, {
      onSuccess: (data) => {
        setPreferences(data);
        setSavedPreferences(data);
      },
      onError: (message) => showError(message),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateGroup = <G extends keyof NotificationPreferences>(
    group: G,
    patch: Partial<NotificationPreferences[G]>,
  ) => {
    setPreferences((prev) =>
      prev ? { ...prev, [group]: { ...prev[group], ...patch } } : prev,
    );
  };

  const isDirty =
    !!preferences &&
    !!savedPreferences &&
    JSON.stringify(preferences) !== JSON.stringify(savedPreferences);

  const handleSave = () => {
    if (!preferences || !savedPreferences || !isDirty) return;

    const payload: Partial<NotificationPreferences> = {};
    (Object.keys(preferences) as (keyof NotificationPreferences)[]).forEach((group) => {
      if (JSON.stringify(preferences[group]) !== JSON.stringify(savedPreferences[group])) {
        payload[group] = preferences[group] as never;
      }
    });

    savePreferences(payload, {
      onSuccess: (data) => {
        setPreferences(data);
        setSavedPreferences(data);
        showSuccess("Notification preferences saved.");
      },
      onError: (message) => showError(message),
    });
  };

  if (isLoading || !preferences) {
    return (
      <div className="w-full space-y-4 p-6 bg-white">
        {loadError ? (
          <p className="body-sm text-(--color-text-caption) px-6 py-4">
            Failed to load notification preferences. Please refresh.
          </p>
        ) : (
          <div className="space-y-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 p-6 bg-white">
      <div>
        <div className="p-6">
          <h3 className="body-md font-semibold text-(--color-text-heading)">
            Transaction Alerts
          </h3>
        </div>
        <div className="space-y-1">
          <NotificationRow
            title="Incoming Funds"
            description="Get notified when money is received."
            checked={preferences.transactions.incoming_funds}
            onChange={(checked) => updateGroup("transactions", { incoming_funds: checked })}
          />
          <NotificationRow
            title="Outgoing Funds"
            description="Get notified when money is sent."
            checked={preferences.transactions.outgoing_funds}
            onChange={(checked) => updateGroup("transactions", { outgoing_funds: checked })}
          />
        </div>
      </div>

      <div>
        <div className="p-6">
          <h3 className="body-md font-semibold text-(--color-text-heading)">
            Security Alerts
          </h3>
        </div>
        <div className="space-y-1">
          <NotificationRow
            title="Login Attempts"
            description="Receive a notification if a login attempt is detected."
            checked={preferences.security.login_attempts}
            onChange={(checked) => updateGroup("security", { login_attempts: checked })}
          />
          <NotificationRow
            title="Password Changes"
            description="Get alerted when your password is changed."
            checked={preferences.security.password_changes}
            onChange={(checked) => updateGroup("security", { password_changes: checked })}
          />
          <NotificationRow
            title="Account Lockouts"
            description="Notify if your account is locked due to suspicious activities."
            checked={preferences.security.account_lockouts}
            onChange={(checked) => updateGroup("security", { account_lockouts: checked })}
          />
        </div>
      </div>

      <div>
        <div className="p-6">
          <h3 className="body-md font-semibold text-(--color-text-heading)">
            Notification Channels
          </h3>
        </div>
        <div className="space-y-1">
          <NotificationRow
            title="In-App Notifications"
            description="Receive alerts in your notification feed inside the app."
            checked={preferences.channels.push}
            onChange={(checked) => updateGroup("channels", { push: checked })}
          />
          <NotificationRow
            title="Email Notifications"
            description="Receive alerts by email."
            checked={preferences.channels.email}
            onChange={(checked) => updateGroup("channels", { email: checked })}
          />
        </div>
      </div>

      <div className="flex justify-end px-6 pt-2 pb-2">
        <button
          onClick={handleSave}
          disabled={isSaving || !isDirty}
          className="mb-6 w-full flex-1 rounded-lg bg-[#3C329D] px-4 py-2.5 h-9 body-xs font-semibold text-white hover:bg-[#282170] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3C329D] focus:ring-offset-2 disabled:opacity-50">
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default NotificationsTab;
