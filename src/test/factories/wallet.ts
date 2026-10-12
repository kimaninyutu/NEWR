import type { WalletData } from "@/utils/lib/types/wallet.types";

export function makeWallet(overrides: Partial<WalletData> = {}): WalletData {
  return {
    account_id: "test-wallet", currency: "USD", balance: "1000.00",
    ledger_balance: "1000.00", status: "active", ...overrides,
  };
}
