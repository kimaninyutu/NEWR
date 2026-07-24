export interface InteracChallengeState {
  submittedEmail: string;
  challengeToken: string;
  challengeCreatedAt: number;
}

const CHALLENGE_TTL_MS = 15 * 60 * 1000;

const storageKey = (businessId: string) => `interac_email_challenge:${businessId}`;

export const saveInteracChallenge = (businessId: string, state: InteracChallengeState) => {
  sessionStorage.setItem(storageKey(businessId), JSON.stringify(state));
};

export const getInteracChallenge = (businessId: string): InteracChallengeState | null => {
  const raw = sessionStorage.getItem(storageKey(businessId));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as InteracChallengeState;
    if (Date.now() - parsed.challengeCreatedAt > CHALLENGE_TTL_MS) {
      sessionStorage.removeItem(storageKey(businessId));
      return null;
    }
    return parsed;
  } catch {
    sessionStorage.removeItem(storageKey(businessId));
    return null;
  }
};

export const clearInteracChallenge = (businessId: string) => {
  sessionStorage.removeItem(storageKey(businessId));
};
