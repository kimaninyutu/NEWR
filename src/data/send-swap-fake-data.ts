import type { WalletCapabilities } from "@/utils/lib/types/wallet.types";
import type {
  Beneficiary,
  Bank,
  PayoutBreakdown,
  PayoutData,
  ConfirmResult,
  SwapBreakdown,
  SwapData,
} from "@/utils/lib/types/payout.types";

/**
 * There is no Send/Swap API on the business backend yet. Everything in this
 * file stands in for it so the UI/flow can be built and demoed now; the
 * `fakePayoutApi` / `fakeSwapApi` objects below mirror the real
 * payout.service.ts / swap.service.ts response shapes so swapping to the
 * real services later is a one-line import change in send-money.tsx/swap.tsx.
 */

interface FakeApiResponse<T> {
  data: { status: "success"; message: string; data: T };
}

const fakeDelay = <T,>(data: T, ms = 500): Promise<FakeApiResponse<T>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ data: { status: "success", message: "", data } }), ms),
  );

// Rough USD-relative rates purely for fake conversion math.
const FAKE_RATES: Record<string, number> = {
  USD: 1,
  GBP: 0.79,
  NGN: 1550,
  CAD: 1.36,
  EUR: 0.92,
  GHS: 15.2,
};

const rateBetween = (from: string, to: string) =>
  (FAKE_RATES[to] ?? 1) / (FAKE_RATES[from] ?? 1);

export const getFakeCapabilities = (currency: string): WalletCapabilities => {
  const isNaira = currency === "NGN";

  return {
    external_transfer: {
      enabled: true,
      label: isNaira ? "Bank Transfer" : "Interac e-Transfer",
      payout_type: "external",
      transfer_method: isNaira ? "bank_transfer" : "interac",
      show_breakdown: true,
      lookup: isNaira
        ? {
            endpoint: "banks/resolve-account",
            by: "account_number",
            requires: ["bank_id", "account_number"],
            populates: ["account_name"],
          }
        : {
            endpoint: "payouts/lookup-user",
            by: "email",
            requires: ["email"],
            populates: ["full_name"],
          },
      fields: isNaira
        ? [
            { name: "bank_id", type: "select", required: true, label: "Bank" },
            {
              name: "account_number",
              type: "text",
              required: true,
              label: "Account Number",
              max_length: 10,
            },
            {
              name: "account_name",
              type: "text",
              required: false,
              label: "Account Name",
              readonly: true,
            },
            { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
          ]
        : [
            { name: "email", type: "email", required: true, label: "Recipient Email" },
            {
              name: "full_name",
              type: "text",
              required: false,
              label: "Recipient Name",
              readonly: true,
            },
            { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
          ],
    },
    wallet_transfer: {
      enabled: true,
      label: `${currency} Wallet`,
      payout_type: "internal",
      transfer_method: "wallet_transfer",
      show_breakdown: true,
      lookup: {
        endpoint: "payouts/lookup-user",
        by: "email",
        requires: ["email"],
        populates: ["full_name"],
      },
      fields: [
        { name: "email", type: "email", required: true, label: "Recipient Email" },
        {
          name: "full_name",
          type: "text",
          required: false,
          label: "Recipient Name",
          readonly: true,
        },
        { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
      ],
    },
    other_wallet_transfer: {
      enabled: true,
      label: "Other Wallet",
      payout_type: "internal",
      transfer_method: "other_wallet_transfer",
      show_breakdown: true,
      lookup: {
        endpoint: "payouts/lookup-user",
        by: "email",
        requires: ["email"],
        populates: ["full_name"],
      },
      fields: [
        {
          name: "to_currency",
          type: "select",
          required: true,
          label: "Recipient Currency",
          options: Object.keys(FAKE_RATES).filter((c) => c !== currency),
        },
        { name: "email", type: "email", required: true, label: "Recipient Email" },
        {
          name: "full_name",
          type: "text",
          required: false,
          label: "Recipient Name",
          readonly: true,
        },
        {
          name: "amount",
          type: "dual_decimal",
          required: true,
          label: "Amount to Send",
          pair: { name: "amount_to", label: "Amount to Receive", currency: "USD" },
        },
      ],
    },
  };
};

export const FAKE_BENEFICIARIES: Beneficiary[] = [
  {
    beneficiary_id: "ben_001",
    currency: "USD",
    transfer_method: "wallet_transfer",
    full_name: "Jordan Rivers",
    email: "jordan.rivers@example.com",
  },
  {
    beneficiary_id: "ben_002",
    currency: "NGN",
    transfer_method: "bank_transfer",
    account_name: "Amaka Obi",
    account_number: "0123456789",
    bank_id: "bank_001",
    bank_name: "Providus Bank",
  },
  {
    beneficiary_id: "ben_003",
    currency: "GBP",
    transfer_method: "interac",
    full_name: "Sam Whitfield",
    email: "sam.whitfield@example.com",
  },
];

export const FAKE_BANKS: Bank[] = [
  { bank_id: "bank_001", name: "Providus Bank", code: "101" },
  { bank_id: "bank_002", name: "GTBank", code: "058" },
  { bank_id: "bank_003", name: "Access Bank", code: "044" },
  { bank_id: "bank_004", name: "Zenith Bank", code: "057" },
];

interface FakeBreakdownQuery {
  currency: string;
  amount?: string;
  amount_to?: string;
  to_currency?: string;
}

export const fakePayoutApi = {
  listBeneficiaries: (query: { currency: string; transfer_method: string }) =>
    fakeDelay(FAKE_BENEFICIARIES.filter((b) => b.currency === query.currency), 400),

  listBanks: () => fakeDelay(FAKE_BANKS, 400),

  lookupUser: (query: { email: string }) =>
    fakeDelay(
      {
        full_name:
          FAKE_BENEFICIARIES.find((b) => b.email === query.email)?.full_name ||
          "Jordan Rivers",
      },
      600,
    ),

  resolveAccount: () => fakeDelay({ account_name: "Amaka Obi" }, 600),
  verifyAccount: () => fakeDelay({ account_name: "Amaka Obi" }, 600),

  breakdown: (query: FakeBreakdownQuery) => {
    const isReceiveSide = !query.amount && !!query.amount_to;
    const rawAmount = Number((query.amount ?? query.amount_to ?? "0").replace(/,/g, "")) || 0;
    const toCurrency = query.to_currency || query.currency;
    const rate = rateBetween(query.currency, toCurrency);

    const sendAmount = isReceiveSide ? rawAmount / rate : rawAmount;
    const receiveAmount = isReceiveSide ? rawAmount : rawAmount * rate;
    const fee = Math.round((sendAmount * 0.015 + 1) * 100) / 100;

    const result: PayoutBreakdown = {
      fee_amount: fee.toFixed(2),
      total_fees: fee.toFixed(2),
      total_debit: (sendAmount + fee).toFixed(2),
      amount: sendAmount.toFixed(2),
      amount_to: receiveAmount.toFixed(2),
      recipient_gets: receiveAmount.toFixed(2),
      rate_display:
        toCurrency !== query.currency
          ? `1 ${query.currency} = ${rate.toFixed(4)} ${toCurrency}`
          : null,
      insufficient_funds: false,
      limit_exceeded: false,
    };
    return fakeDelay(result, 500);
  },

  createPayout: (payload: Record<string, unknown>) => {
    const data: PayoutData = {
      confirm_token: `fake-token-${Date.now()}`,
      two_fa_method: "email",
      amount: String(payload.amount ?? payload.amount_to ?? "0"),
      currency: String(payload.currency ?? ""),
    };
    return fakeDelay(data, 700);
  },

  confirmPayout: (data: { code: string }): Promise<FakeApiResponse<ConfirmResult>> => {
    if (data.code === "000000") {
      return Promise.reject(new Error("Invalid verification code."));
    }
    return fakeDelay({ transaction_id: `txn_${Date.now()}`, status: "completed" }, 700);
  },

  resendOtp: () => fakeDelay(undefined, 400),
  cancelPayout: () => fakeDelay(undefined, 200),
};

interface FakeSwapBreakdownQuery {
  from_currency: string;
  to_currency: string;
  amount?: string;
  amount_to?: string;
}

export const fakeSwapApi = {
  breakdown: (query: FakeSwapBreakdownQuery) => {
    const isReceiveSide = !query.amount && !!query.amount_to;
    const rawAmount = Number((query.amount ?? query.amount_to ?? "0").replace(/,/g, "")) || 0;
    const rate = rateBetween(query.from_currency, query.to_currency);

    const fromAmount = isReceiveSide ? rawAmount / rate : rawAmount;
    const receiveAmount = isReceiveSide ? rawAmount : rawAmount * rate;
    const fee = Math.round(fromAmount * 0.01 * 100) / 100;
    const convertible = fromAmount - fee;
    const amountReceived = convertible * rate;

    const result: SwapBreakdown = {
      from_currency: query.from_currency,
      to_currency: query.to_currency,
      from_amount: fromAmount.toFixed(2),
      amount: fromAmount.toFixed(2),
      amount_received: (isReceiveSide ? receiveAmount : amountReceived).toFixed(2),
      recipient_gets: (isReceiveSide ? receiveAmount : amountReceived).toFixed(2),
      total_fees: fee.toFixed(2),
      fee_amount: fee.toFixed(2),
      rate_display: `1 ${query.from_currency} = ${rate.toFixed(4)} ${query.to_currency}`,
      insufficient_funds: false,
      limit_exceeded: false,
    };
    return fakeDelay(result, 500);
  },

  createSwap: (payload: { from_currency: string; to_currency: string; amount: number }) => {
    const data: SwapData = {
      confirm_token: `fake-swap-token-${Date.now()}`,
      two_fa_method: "email",
      from_currency: payload.from_currency,
      to_currency: payload.to_currency,
      amount: String(payload.amount),
    };
    return fakeDelay(data, 700);
  },

  confirmSwap: (data: { code: string }): Promise<FakeApiResponse<ConfirmResult>> => {
    if (data.code === "000000") {
      return Promise.reject(new Error("Invalid verification code."));
    }
    return fakeDelay({ transaction_id: `swap_${Date.now()}`, status: "completed" }, 700);
  },

  resendOtp: () => fakeDelay(undefined, 400),
  cancelSwap: () => fakeDelay(undefined, 200),
};
