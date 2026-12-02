// CAD is paused while we migrate to a new provider. Existing CAD wallets stay
// viewable (balance, details, transactions) and swap still works. Send, Fund
// Wallet, Interac email setup, new CAD wallets and CAD on invoices are blocked
// or hidden (CadUnavailableModal is shown where the user clicks an action).
// Flip this to false once CAD is restored.
export const CAD_WALLET_PAUSED = false;

export const isCadPaused = (currency?: string | null) =>
  CAD_WALLET_PAUSED && currency === "CAD";
