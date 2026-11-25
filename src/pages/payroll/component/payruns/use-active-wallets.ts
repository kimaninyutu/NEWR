import { useMemo } from "react";
import { useBusinessRead } from "@/api/hooks/use-business-read";
import { businessApi } from "@/api/services/business-api.service";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type { WalletOption } from "./data";

const toWalletOption = (wallet: WalletData): WalletOption => ({
  id: wallet.account_id,
  name: CURRENCY_NAMES[wallet.currency] ?? wallet.currency,
  currency: wallet.currency,
  balance: wallet.balance,
  status: "Active",
});

/** The business wallets that can fund payroll: only active ones (else the API answers 422). */
export function useActiveWallets() {
  const read = useBusinessRead<WalletData[]>(businessApi.read, "wallets");
  const wallets = useMemo(
    () =>
      read.data
        ?.filter((wallet) => wallet.status === "active")
        .map(toWalletOption),
    [read.data],
  );
  return { wallets, error: read.error, reload: read.reload };
}
