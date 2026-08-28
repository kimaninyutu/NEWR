import type { WalletCapabilities } from "@/utils/lib/types/wallet.types";

const EXTERNAL_RAIL: Record<string, { label: string; transfer_method: string }> = {
  NGN: { label: "Bank Transfer", transfer_method: "bank_transfer" },
  CAD: { label: "Interac e-Transfer", transfer_method: "interac" },
  GBP: { label: "Faster Payments", transfer_method: "bank_transfer" },
  USD: { label: "ACH / Fedwire", transfer_method: "bank_transfer" },
  EUR: { label: "SEPA Transfer", transfer_method: "bank_transfer" },
};

const BRIDGE_PAYOUT_CURRENCIES = new Set(["USD", "EUR", "GBP"]);

export const isBridgeWalletProvider = (provider?: string | null) =>
  provider === "bridge" || provider === "global";

export const supportsBridgePayout = (
  currency: string,
  provider?: string | null,
) => isBridgeWalletProvider(provider) && BRIDGE_PAYOUT_CURRENCIES.has(currency);

const internalCapability = (label: string): WalletCapabilities["wallet_transfer"] => ({
  enabled: true,
  label,
  payout_type: "internal",
  transfer_method: "internal",
  show_breakdown: true,
  lookup: {
    endpoint: "payouts/lookup-user",
    by: "recipient",
    requires: ["recipient"],
    populates: ["name"],
  },
  fields: [
    {
      name: "recipient",
      type: "text",
      required: true,
      label: "Rolla Tag",
      max_length: 31,
      pattern: "^@?[A-Za-z0-9._-]{3,30}$",
      validation_message: "Enter a valid Rolla tag.",
      placeholder: "@rollatag",
    },
    { name: "name", type: "text", required: false, label: "Recipient Name", readonly: true },
    { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
  ],
});

export const getPayoutCapabilities = (currency: string, provider?: string | null): WalletCapabilities => {
  const isBridge = isBridgeWalletProvider(provider);
  const rail = isBridge
    ? supportsBridgePayout(currency, provider)
      ? EXTERNAL_RAIL[currency]
      : undefined
    : currency === "USD" || currency === "EUR"
      ? undefined
      : EXTERNAL_RAIL[currency];

  return {
    external_transfer: rail
      ? {
          enabled: true,
          label: rail.label,
          payout_type: "external",
          transfer_method: rail.transfer_method,
          show_breakdown: true,
          ...(currency === "USD"
            ? {
                fields: [
                  { name: "payment_rail", type: "select", required: true, label: "Payment Rail", options: ["ach", "wire"] },
                  { name: "bank_name", type: "text", required: true, label: "Bank Name" },
                  { name: "account_number", type: "text", required: true, label: "Account Number" },
                  { name: "routing_number", type: "text", required: true, label: "ABA Routing Number", max_length: 9, pattern: "^\\d{9}$", validation_message: "Enter a 9-digit routing number" },
                  { name: "checking_or_savings", type: "select", required: true, label: "Account Type", options: ["checking", "savings"] },
                  { name: "account_owner_type", type: "select", required: true, label: "Account Ownership", options: ["individual", "business"] },
                  { name: "first_name", type: "text", required: true, label: "Account Holder First Name" },
                  { name: "last_name", type: "text", required: true, label: "Account Holder Last Name" },
                  { name: "business_name", type: "text", required: true, label: "Beneficiary Business Name" },
                  { name: "country", type: "text", required: true, label: "Country Code (ISO alpha-3)", max_length: 3, pattern: "^[A-Za-z]{3}$", validation_message: "Enter a 3-letter country code" },
                  { name: "street", type: "text", required: true, label: "Street Address" },
                  { name: "street_line_2", type: "text", required: false, label: "Address Line 2" },
                  { name: "city", type: "text", required: true, label: "City" },
                  { name: "state", type: "text", required: false, label: "State" },
                  { name: "zip_code", type: "text", required: true, label: "ZIP Code" },
                  { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
                ],
              }
            : currency === "EUR"
              ? {
                  fields: [
                    { name: "bank_name", type: "text", required: true, label: "Bank Name" },
                    { name: "iban", type: "text", required: true, label: "IBAN" },
                    { name: "bic", type: "text", required: true, label: "BIC / SWIFT" },
                    { name: "account_owner_type", type: "select", required: true, label: "Account Ownership", options: ["individual", "business"] },
                    { name: "first_name", type: "text", required: true, label: "Account Holder First Name" },
                    { name: "last_name", type: "text", required: true, label: "Account Holder Last Name" },
                    { name: "business_name", type: "text", required: true, label: "Beneficiary Business Name" },
                    { name: "country", type: "text", required: true, label: "Country Code (ISO alpha-3)", max_length: 3, pattern: "^[A-Za-z]{3}$", validation_message: "Enter a 3-letter country code" },
                    { name: "street", type: "text", required: true, label: "Street Address" },
                    { name: "street_line_2", type: "text", required: false, label: "Address Line 2" },
                    { name: "city", type: "text", required: true, label: "City" },
                    { name: "state", type: "text", required: false, label: "State / Province" },
                    { name: "zip_code", type: "text", required: true, label: "Postal Code" },
                    { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
                  ],
                }
              : currency === "NGN"
            ? {
                lookup: {
                  endpoint: "banks/resolve-account",
                  by: "account_number",
                  requires: ["bank_id", "account_number"],
                  populates: ["account_name"],
                },
                fields: [
                  {
                    name: "bank_id",
                    type: "select",
                    required: true,
                    label: "Bank",
                  },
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
                  {
                    name: "amount",
                    type: "decimal",
                    required: true,
                    label: "Amount to Send",
                  },
                ],
              }
            : currency === "CAD"
              ? {
                  fields: [
                    {
                      name: "email",
                      type: "email",
                      required: true,
                      label: "Recipient Email",
                    },
                    {
                      name: "first_name",
                      type: "text",
                      required: true,
                      label: "First Name",
                    },
                    {
                      name: "last_name",
                      type: "text",
                      required: true,
                      label: "Last Name",
                    },
                    {
                      name: "amount",
                      type: "decimal",
                      required: true,
                      label: "Amount to Send",
                    },
                  ],
                }
              : currency === "GBP" && isBridge
                ? {
                    fields: [
                      { name: "bank_name", type: "text", required: true, label: "Bank Name" },
                      { name: "account_number", type: "text", required: true, label: "Account Number", max_length: 8, pattern: "^\\d{8}$", validation_message: "Enter an 8-digit account number" },
                      { name: "sort_code", type: "text", required: true, label: "Sort Code", max_length: 6, pattern: "^\\d{6}$", validation_message: "Enter a 6-digit sort code" },
                      { name: "account_owner_type", type: "select", required: true, label: "Account Ownership", options: ["individual", "business"] },
                      { name: "first_name", type: "text", required: true, label: "Account Holder First Name" },
                      { name: "last_name", type: "text", required: true, label: "Account Holder Last Name" },
                      { name: "business_name", type: "text", required: true, label: "Beneficiary Business Name" },
                      { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
                    ],
                  }
                : {
                  fields: [
                    {
                      name: "account_number",
                      type: "text",
                      required: true,
                      label: "Account Number",
                    },
                    {
                      name: "account_name",
                      type: "text",
                      required: true,
                      label: "Account Name",
                    },
                    {
                      name: "sort_code",
                      type: "text",
                      required: true,
                      label: "Sort Code",
                    },
                    {
                      name: "country",
                      type: "text",
                      required: true,
                      label: "Country",
                    },
                    {
                      name: "street",
                      type: "text",
                      required: true,
                      label: "Street",
                    },
                    {
                      name: "city",
                      type: "text",
                      required: true,
                      label: "City",
                    },
                    {
                      name: "zip_code",
                      type: "text",
                      required: true,
                      label: "Zip Code",
                    },
                    {
                      name: "amount",
                      type: "decimal",
                      required: true,
                      label: "Amount to Send",
                    },
                  ],
                }),
        }
      : {
          enabled: false,
          label: "",
          payout_type: "external",
          transfer_method: "",
          show_breakdown: false,
          fields: [],
        },
    wallet_transfer: isBridge ? undefined : internalCapability(`${currency} Wallet`),
    other_wallet_transfer: isBridge ? undefined : {
      ...internalCapability("Other Wallet")!,
      fields: [
        {
          name: "to_currency",
          type: "select",
          required: true,
          label: "Recipient Currency",
          options: Object.keys(EXTERNAL_RAIL)
            .concat(["USD", "EUR", "GHS"])
            .filter((c) => c !== currency),
        },
        {
          name: "recipient",
          type: "text",
          required: true,
          label: "Rolla Tag",
          max_length: 31,
          pattern: "^@?[A-Za-z0-9._-]{3,30}$",
          validation_message: "Enter a valid Rolla tag.",
          placeholder: "@rollatag",
        },
        {
          name: "name",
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
          pair: {
            name: "amount_to",
            label: "Amount to Receive",
            currency: "to_currency",
          },
        },
      ],
    },
  };
};
