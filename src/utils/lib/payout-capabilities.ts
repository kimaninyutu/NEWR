import type { WalletCapabilities } from "@/utils/lib/types/wallet.types";

const EXTERNAL_RAIL: Record<string, { label: string; transfer_method: string }> = {
  NGN: { label: "Bank Transfer", transfer_method: "bank_transfer" },
  CAD: { label: "Interac e-Transfer", transfer_method: "interac" },
  GBP: { label: "Bank Transfer", transfer_method: "bank_transfer" },
};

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
    { name: "recipient", type: "text", required: true, label: "Recipient Email or Rolla Tag" },
    { name: "name", type: "text", required: false, label: "Recipient Name", readonly: true },
    { name: "amount", type: "decimal", required: true, label: "Amount to Send" },
  ],
});

export const getPayoutCapabilities = (currency: string): WalletCapabilities => {
  const rail = EXTERNAL_RAIL[currency];

  return {
    external_transfer: rail
      ? {
          enabled: true,
          label: rail.label,
          payout_type: "external",
          transfer_method: rail.transfer_method,
          show_breakdown: true,
          ...(currency === "NGN"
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
    wallet_transfer: internalCapability(`${currency} Wallet`),
    other_wallet_transfer: {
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
          label: "Recipient Email or Rolla Tag",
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
