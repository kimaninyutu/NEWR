import type { Beneficiary } from "@/utils/lib/types/payout.types";

export const getBeneficiaryDisplayName = (b: Beneficiary) => {
  if (b.type === "internal") return b.recipient.name || b.name;
  if (b.type === "interac") return `${b.first_name} ${b.last_name}`.trim();
  return b.account_name;
};

export const getBeneficiaryFieldValues = (b: Beneficiary): Record<string, string> => {
  if (b.type === "internal") return { recipient: b.recipient.email || b.recipient.rolla_tag || "", name: b.recipient.name };
  if (b.type === "bank_transfer") return { bank_id: b.bank_id, account_number: b.account_number, account_name: b.account_name };
  return { email: b.email, first_name: b.first_name, last_name: b.last_name };
};
