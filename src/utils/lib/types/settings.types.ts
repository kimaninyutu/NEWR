export interface NotificationPreferences {
  transactions: {
    incoming_funds: boolean;
    outgoing_funds: boolean;
  };
  security: {
    login_attempts: boolean;
    password_changes: boolean;
    account_lockouts: boolean;
  };
  channels: {
    // Wire field stays "push" for B2C payload compatibility, but for B2B
    // this currently controls in-app feed records only — there is no
    // browser/mobile push delivery yet. Surface it in the UI as "in-app".
    push: boolean;
    email: boolean;
  };
}

export type NotificationPreferencesPayload = Partial<NotificationPreferences>;
