import Button from "@/components/shared/form/button";
import { CloseIcon, CopyIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import type {
  WalletData,
  WalletRoutingDetails,
} from "@/utils/lib/types/wallet.types";

type FundingField = { label: string; value: string };

const toDisplayValue = (value: unknown): string | null => {
  if (Array.isArray(value)) {
    const values = value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
    return values.length > 0 ? values.join(", ") : null;
  }
  return typeof value === "string" && value.trim() ? value.trim() : null;
};

const toTitleCase = (value: string) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const getRoutingFields = (
  routingDetails: string | WalletRoutingDetails | null | undefined,
): FundingField[] => {
  if (typeof routingDetails === "string") {
    const value = toDisplayValue(routingDetails);
    return value ? [{ label: "Routing Details", value }] : [];
  }
  if (!routingDetails) return [];

  const candidates: Array<{
    label: string;
    value: unknown;
    format?: (value: string) => string;
  }> = [
    { label: "Routing Number", value: routingDetails.bank_routing_number },
    {
      label: "Payment Rails",
      value: routingDetails.payment_rails,
      format: toTitleCase,
    },
    {
      label: "Destination Currency",
      value: routingDetails.destination_currency,
      format: (value) => value.toUpperCase(),
    },
    {
      label: "Destination Chain",
      value: routingDetails.destination_chain,
      format: toTitleCase,
    },
    {
      label: "Beneficiary Address",
      value: routingDetails.bank_beneficiary_address,
    },
  ];

  return candidates.flatMap(({ label, value, format }) => {
    const displayValue = toDisplayValue(value);
    if (!displayValue) return [];
    return [{
      label,
      value: format
        ? displayValue.split(", ").map(format).join(", ")
        : displayValue,
    }];
  });
};

const getFundingFields = (data: WalletData): FundingField[] => {
  const candidates: Array<{ label: string; value: unknown }> = [
    { label: "Account Name", value: data.account_name },
    { label: "Account Number", value: data.account_number },
    { label: "IBAN", value: data.iban },
    { label: "Bank Name", value: data.bank_name },
    {
      label: data.currency === "EUR" ? "BIC / SWIFT" : "Bank Code",
      value: data.bank_code,
    },
    { label: "Sort Code", value: data.sort_code },
    { label: "Bank Address", value: data.bank_address },
  ];

  return [
    ...candidates.flatMap(({ label, value }) => {
      const displayValue = toDisplayValue(value);
      return displayValue ? [{ label, value: displayValue }] : [];
    }),
    ...getRoutingFields(data.routing_details),
  ];
};

const FundOtherWallet = ({ data }: { data: WalletData }) => {
  const { closeModal } = useModal();
  const { showSuccess } = useToast();
  const fields = getFundingFields(data);
  const hasBankDetails = Boolean(data.account_number || data.iban);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(
      fields.map(({ label, value }) => `${label}: ${value}`).join("\n"),
    );
    showSuccess("Funding details copied.");
  };

  if (!hasBankDetails) {
    return (
      <div className="bg-white rounded w-[380px] p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="h6 text-(--color-text-heading)">
            Fund {data.currency} Wallet
          </h2>
          <button
            type="button"
            onClick={closeModal}
            className="p-1 -mr-1 mt-0.5 cursor-pointer">
            <CloseIcon />
          </button>
        </div>

        <p className="body-xs text-(--color-text-caption) mt-6">
          Bank transfer details are not available for this wallet yet. Please
          try again later or contact support.
        </p>

        <Button className="w-full mt-6" onClick={closeModal}>
          Okay
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded w-[min(520px,calc(100vw-32px))] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">
          Fund {data.currency} Wallet
        </h2>
        <button
          type="button"
          onClick={closeModal}
          className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Deposit with Bank Transfer
      </p>

      <p className="body-xs text-(--color-text-body) mb-4">
        Send a bank transfer from your bank to the account details provided
        below:
      </p>

      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="flex items-center gap-2 font-medium text-(--color-text-heading)">
            {data.account_number ?? data.iban}
            <button
              type="button"
              onClick={handleCopyAll}
              aria-label="Copy funding details"
              className="cursor-pointer text-(--color-text-caption)">
              <CopyIcon />
            </button>
          </p>
          <p className="text-xs text-(--color-text-heading) mt-0.5">
            {data.account_number ? "Account Number" : "IBAN"}
          </p>
        </div>
        <div className="text-right">
          <p className="font-medium text-(--color-text-heading)">
            {data.account_name ?? "—"}
          </p>
          <p className="text-xs text-(--color-text-heading) mt-0.5">
            Account Name
          </p>
        </div>
      </div>

      <div className="mb-6">
        <p className="font-medium text-(--color-text-heading)">
          {data.bank_name}
        </p>
        <p className="text-xs text-(--color-text-heading) mt-0.5">Bank</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[38vh] overflow-y-auto mb-6">
        {fields
          .filter(
            ({ label }) =>
              !["Account Name", "Account Number", "IBAN", "Bank Name"].includes(
                label,
              ),
          )
          .map(({ label, value }) => (
            <div
              key={label}
              className="rounded-sm border border-(--color-border-subtle) p-3 min-w-0">
              <p className="text-xs text-(--color-text-caption)">{label}</p>
              <p className="body-sm font-medium text-(--color-text-heading) mt-1 break-words">
                {value}
              </p>
            </div>
          ))}
      </div>

      <div className="border border-(--color-error) rounded p-3 mb-6">
        <p className="body-xs text-(--color-text-error)">
          Please ensure you copy the account details correctly so the transfer
          reflects in your wallet.
        </p>
      </div>

      <Button className="w-full" onClick={closeModal}>
        Okay
      </Button>
    </div>
  );
};

export default FundOtherWallet;
