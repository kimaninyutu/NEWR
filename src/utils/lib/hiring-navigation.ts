import type { Hire } from "./types/hiring.types";

export const teamRoutes = {
  list: "/teams",
  member: "/teams/:id",
  create: "/teams/create",
  selectEntity: "/teams/create/entity",
  selectContractor: "/teams/contractor",
  individualContractor: "/teams/contractor/individual",
  businessContractor: "/teams/contractor/business",
  bulkContractors: "/teams/contractor/bulk",
  contractorDraft: "/teams/contractor/:id",
  rollaEntity: "/team/entity/rolla",
  rollaDraft: "/team/entity/rolla/:id",
  companyEntity: "/teams/create/company",
  companyDraft: "/teams/create/company/:id",
  legacyRollaEntity: "/teams/rolla-entity",
  onboarding: "/onboarding",
  onboardingDetails: "/onboarding/:id",
} as const;

export const getTeamMemberPath = (id: string) =>
  teamRoutes.member.replace(":id", id);
export const getOnboardingDetailsPath = (id: string) =>
  teamRoutes.onboardingDetails.replace(":id", id);

// A draft only exists once a user has reached the create wizard's final
// step, at which point worker_type (and employment_entity, for employees)
// are already fixed by whichever route created it — so routing back only
// needs those two fields, never the server-derived `category`.
export const getHireFormPath = (hire: Hire): string => {
  if (hire.worker_type === "contractor") {
    return teamRoutes.contractorDraft.replace(":id", hire.hire_id);
  }
  if (hire.employment_entity === "rolla") {
    return teamRoutes.rollaDraft.replace(":id", hire.hire_id);
  }
  return teamRoutes.companyDraft.replace(":id", hire.hire_id);
};

export const getPendingHireFormPath = (hire: Hire): string | undefined => {
  if (hire.status === "draft") return getHireFormPath(hire);
  if (
    hire.status === "submitted" &&
    (hire.worker_type === "contractor" ||
      (hire.employment_entity === "rolla" &&
        ["awaiting_quote", "sign_addendum"].includes(hire.required_action)))
  )
    return getHireFormPath(hire);
};
