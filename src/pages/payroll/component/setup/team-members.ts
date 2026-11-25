import { format, isValid, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import type { AvailableEmployee } from "../payruns/data";

export interface TeamMember extends AvailableEmployee {
  /** The hire's API pay frequency ("monthly"), used to preset the schedule. */
  payFrequency: string | null;
}

const NONE = "—";

const CATEGORY_LABELS: Record<string, string> = {
  direct_employee: "Direct Employee",
  global_employee: "Global Employee",
  contractor: "Contractor",
};

const PAY_TYPE_LABELS: Record<string, string> = {
  salary: "Salary",
  hourly: "Hourly",
  fixed_rate: "Fixed Rate",
  pay_as_you_go: "Pay As You Go",
};

const displayDate = (value: string | null) => {
  const date = value ? parseISO(value) : undefined;
  return date && isValid(date) ? format(date, "dd/MM/yyyy") : NONE;
};

export const teamMemberFromHire = (hire: Hire): TeamMember => {
  const pay = hire.compensation;
  return {
    id: hire.hire_id,
    name: hire.full_name ?? hire.email ?? NONE,
    employmentType: CATEGORY_LABELS[hire.category ?? ""] ?? NONE,
    country: hire.country ?? NONE,
    currency: pay?.currency ?? NONE,
    payType: PAY_TYPE_LABELS[pay?.type ?? pay?.contract_type ?? ""] ?? NONE,
    role: hire.job_title ?? NONE,
    startDate: displayDate(hire.start_date),
    payFrequency: pay?.pay_frequency ?? null,
  };
};

/** The pay frequency every member shares, or null when they differ. */
export const sharedPayFrequency = (members: TeamMember[]) => {
  const frequencies = new Set(members.map((member) => member.payFrequency));
  return frequencies.size === 1 ? [...frequencies][0] : null;
};
