// CAD is paused while we migrate to a new provider. Users can still open the
// CAD wallet page, but every CAD action shows CadUnavailableModal instead.
// Flip this to false once CAD is restored.
export const CAD_WALLET_PAUSED = true;

export const isCadPaused = (currency?: string | null) =>
  CAD_WALLET_PAUSED && currency === "CAD";
