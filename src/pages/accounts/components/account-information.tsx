import { useState } from "react";
import type {
  WalletData,
  WalletRoutingDetails,
} from "@/utils/lib/types/wallet.types";
import { CopyIcon, InfoIcon } from "@/components/shared/icons";
import { useToast } from "@/utils/hooks/useToast";
import { useModal } from "@/utils/hooks/useModal";
import { getErrorMessage } from "@/utils/lib/error-utils";
import Button from "@/components/shared/form/button";
import AddInteracEmailModal from "./interac-email/add-interac-email-modal";
import CadUnavailableModal from "./cad-unavailable-modal";
import { isCadPaused } from "./cad-paused";

export interface AccountInformationProps {
  data: WalletData | null;
  isLoading?: boolean;
  onInteracEmailLinked?: () => void;
}

const LoadingSkeleton = () => (
  <div className="mt-8 w-full p-6 rounded-md bg-white animate-pulse">
    <div className="h-4 w-40 rounded bg-gray-200 mb-5" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="h-3 w-20 rounded bg-gray-200" />
          <div className="h-4 w-28 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  </div>
);

const InfoField = ({
  label,
  value,
  colSpan2,
}: {
  label: string;
  value: string;
  colSpan2?: boolean;
}) => (
  <div className={`flex flex-col gap-1 ${colSpan2 ? "md:col-span-2" : ""}`}>
    <span className="body-sm text-(--color-text-caption)">{label}</span>
    <span className="body-sm font-medium text-(--color-text-body) break-all">
      {value}
    </span>
  </div>
);

type AccountField = {
  label: string;
  value: string;
};

const toDisplayValue = (value: string | string[] | null | undefined) => {
  if (Array.isArray(value)) {
    const values = value.map((item) => item.trim()).filter(Boolean);
    return values.length > 0 ? values.join(", ") : null;
  }

  const trimmedValue = value?.trim();
  return trimmedValue || null;
};

const toTitleCase = (value: string) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const getRoutingFields = (
  routingDetails: WalletData["routing_details"],
): AccountField[] => {
  if (typeof routingDetails === "string") {
    const value = toDisplayValue(routingDetails);
    return value ? [{ label: "Routing Details", value }] : [];
  }

  if (!routingDetails) return [];

  const details: Array<{
    label: string;
    value: WalletRoutingDetails[keyof WalletRoutingDetails];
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

  return details.flatMap(({ label, value, format }) => {
    const displayValue = toDisplayValue(value);
    if (!displayValue) return [];

    const formattedValue = format
      ? displayValue.split(", ").map(format).join(", ")
      : displayValue;

    return [{ label, value: formattedValue }];
  });
};

const AccountInformation = ({
  data,
  isLoading,
  onInteracEmailLinked,
}: AccountInformationProps) => {
  const [copied, setCopied] = useState(false);
  const { showSuccess, showError } = useToast();
  const { openModal } = useModal();

  if (isLoading) return <LoadingSkeleton />;
  if (!data) return null;

  const fields: AccountField[] = [
    { label: "Account Name", value: data.account_name },
    { label: "Account Number", value: data.account_number },
    { label: "Interac Email Address", value: data.interac_email },
    { label: "Bank Name", value: data.bank_name },
    { label: "IBAN", value: data.iban },
    { label: "Bank Code", value: data.bank_code },
    { label: "Sort Code", value: data.sort_code },
  ].flatMap(({ label, value }) => {
    const displayValue = toDisplayValue(value);
    return displayValue ? [{ label, value: displayValue }] : [];
  });

  fields.push(...getRoutingFields(data.routing_details));

  // Behavior by status — see BUSINESS_INTERAC_EMAIL_FRONTEND_HANDOFF.md.
  // `interac_email` is only ever populated once status is "approved", so the
  // field above already covers that case; this block covers the rest.
  const isCadWallet = data.currency === "CAD";
  const interacEmailStatus = data.interac_email_status ?? null;

  const bankAddress = data.bank_address;
  const hasAccountInfo = fields.length > 0 || bankAddress;

  const copyAllAccountInfo = async () => {
    const lines = [
      ...fields.map((f) => `${f.label}: ${f.value}`),
      bankAddress ? `Bank Address: ${bankAddress}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      showSuccess("All account information copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  return (
    <div className="mt-8 w-full p-6 rounded-md bg-white">
      <div className="mb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="body-sm font-semibold text-(--color-text-heading)">
            Account Information
          </p>
          {hasAccountInfo && (
            <button
              onClick={copyAllAccountInfo}
              title="Copy all account details"
              className="flex items-center gap-1.5 text-(--color-text-caption) hover:text-(--color-text-body) transition-colors cursor-pointer">
              <CopyIcon />
              <span className="body-xs font-medium">
                {copied ? "Copied!" : "Copy all"}
              </span>
            </button>
          )}
        </div>

        {/* Fields grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {fields.map((f) => (
            <InfoField key={f.label} label={f.label} value={f.value} />
          ))}
          {bankAddress && (
            <InfoField label="Bank Address" value={bankAddress} colSpan2 />
          )}

          {isCadWallet && !data.interac_email && (
            <div className="flex flex-col gap-1">
              <span className="body-sm text-(--color-text-caption)">
                Interac Email Address
              </span>

              {interacEmailStatus === "processing" ? (
                <span className="w-fit body-sm font-medium text-(--color-text-warning) bg-[#FFF6E9] rounded px-3 py-1.5">
                  Under review
                </span>
              ) : (
                <>
                  {interacEmailStatus === "rejected" &&
                    data.interac_email_rejection_reason && (
                      <p className="w-fit body-sm font-medium text-(--color-text-error) bg-[#FDE9E7] rounded px-3 py-1.5">
                        {data.interac_email_rejection_reason}
                      </p>
                    )}
                  <Button
                    variant="SECONDARY"
                    color="WHITE"
                    size="SMALL"
                    className="w-fit"
                    onClick={() =>
                      openModal(
                        isCadPaused(data.currency) ? (
                          <CadUnavailableModal />
                        ) : (
                          <AddInteracEmailModal
                          currency={data.currency}
                          interacEmailStatus={interacEmailStatus}
                          onLinked={onInteracEmailLinked}
                        />
                        ),
                      )
                    }>
                    {interacEmailStatus === "pending_verification"
                      ? "Continue Verification"
                      : interacEmailStatus === "rejected"
                        ? "Try a Different Email"
                        : "Add Email"}
                  </Button>
                </>
              )}
            </div>
          )}

          {!hasAccountInfo && (
            <div className="md:col-span-3 py-6 flex flex-col items-center justify-center text-center">
              <InfoIcon />
              <p className="body-sm font-medium text-(--color-text-caption)">
                No account information available
              </p>
              <p className="body-xs text-(--color-text-disabled) mt-1">
                Account details will appear here once your wallet is set up
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {data.notes && data.notes.length > 0 && (
        <div className="bg-[#F7F8FF] rounded-sm p-5 mt-6">
          <p className="body-sm-medium font-semibold text-(--color-text-heading) mb-2">
            Notes
          </p>
          <ul className="space-y-1.5">
            {data.notes.map((note, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-3 w-1.5 h-1.5 rounded-full bg-[#3C329D] shrink-0" />
                <span className="body-sm-medium text-[#3C329D] leading-relaxed">
                  {note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AccountInformation;
