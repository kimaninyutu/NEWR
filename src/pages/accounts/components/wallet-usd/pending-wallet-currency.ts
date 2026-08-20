export const PENDING_WALLET_CURRENCY_KEY = "pending_wallet_currency";
const PENDING_VERIFICATION_URL_KEY = "pending_wallet_verification_url";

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

export const clearPendingVerification = () => {
  sessionStorage.removeItem(PENDING_WALLET_CURRENCY_KEY);
  sessionStorage.removeItem(PENDING_VERIFICATION_URL_KEY);
};


// The initial wallet-request response can hand back both terms_url and
// verification_url together. We open terms_url first and cache
// verification_url here so it can be opened directly once the user returns,
// instead of relying on `continue` to hand it back again.