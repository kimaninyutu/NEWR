export const PENDING_WALLET_CURRENCY_KEY = "pending_wallet_currency";
const PENDING_VERIFICATION_URL_KEY = "pending_wallet_verification_url";
const PENDING_TERMS_VISITED_KEY = "pending_wallet_terms_visited";

export type Currency = "USD" | "GBP" | "EUR";

const isCurrency = (value: string | null): value is Currency =>
  value === "USD" || value === "GBP" || value === "EUR";

export const getPendingCurrency = (): Currency | null => {
  const pending = sessionStorage.getItem(PENDING_WALLET_CURRENCY_KEY);
  return isCurrency(pending) ? pending : null;
};

export const setPendingVerification = (
  currency: Currency,
  verificationUrl?: string | null,
) => {
  sessionStorage.setItem(PENDING_WALLET_CURRENCY_KEY, currency);
  if (verificationUrl) {
    sessionStorage.setItem(PENDING_VERIFICATION_URL_KEY, verificationUrl);
  } else {
    sessionStorage.removeItem(PENDING_VERIFICATION_URL_KEY);
  }
};

export const takePendingVerificationUrl = (): string | null => {
  const url = sessionStorage.getItem(PENDING_VERIFICATION_URL_KEY);
  if (url) sessionStorage.removeItem(PENDING_VERIFICATION_URL_KEY);
  return url;
};

// The backend keeps handing back BOTH terms_url and verification_url on
// every `continue` call, regardless of whether the user already accepted
// terms — it doesn't track that for us. So once we've sent the user to
// terms_url a first time, remember it ourselves and prefer
// verification_url from then on instead of trusting the backend to have
// dropped terms_url.
export const markTermsVisited = (currency: Currency) => {
  sessionStorage.setItem(PENDING_TERMS_VISITED_KEY, currency);
};

export const hasVisitedTerms = (currency: Currency): boolean =>
  sessionStorage.getItem(PENDING_TERMS_VISITED_KEY) === currency;

export const clearPendingVerification = () => {
  sessionStorage.removeItem(PENDING_WALLET_CURRENCY_KEY);
  sessionStorage.removeItem(PENDING_VERIFICATION_URL_KEY);
  // Deliberately NOT clearing PENDING_TERMS_VISITED_KEY here: this is
  // called from paths like "no cached URL, fall back to polling" where we
  // still need to remember terms were already visited for the next
  // `continue` call. It only needs to outlive this currency's pending
  // attempt, not survive forever, so leaving it is harmless.
};


// The initial wallet-request response can hand back both terms_url and
// verification_url together. We open terms_url first and cache
// verification_url here so it can be opened directly once the user returns,
// instead of relying on `continue` to hand it back again.

// Verification actions the business completes inside RollaPay (top-up form, partner terms);
// anything else is a hosted redirect or a status to poll.
export const IN_APP_KYB_ACTIONS = ["complete_profile", "accept_terms"];

// The partner's hosted terms page posts the signed agreement id to its parent window;
// /wallets/setup relays the same message when the page redirects inside the iframe instead.
export const readSignedAgreementId = (data: unknown): string | null => {
  let value = data;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = record.signedAgreementId ?? record.signed_agreement_id;
  return typeof id === "string" && id.trim() ? id.trim() : null;
};
