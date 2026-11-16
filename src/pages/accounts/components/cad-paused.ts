// CAD is paused while we migrate to a new provider. Send Money on a CAD wallet
// shows CadUnavailableModal instead; everything else works as normal.
// Flip this to false once CAD is restored.
export const CAD_WALLET_PAUSED = true;

export const isCadPaused = (currency?: string | null) =>
  CAD_WALLET_PAUSED && currency === "CAD";
