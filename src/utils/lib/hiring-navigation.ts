import type { Hire } from "./types/hiring.types";

// A draft only exists once a user has reached the create wizard's final
// step, at which point worker_type (and employment_entity, for employees)
// are already fixed by whichever route created it — so routing back only
// needs those two fields, never the server-derived `category`.
export const getHireFormPath = (hire: Hire): string => {
  if (hire.worker_type === "contractor") {
    return `/teams/create/contractor/${hire.hire_id}`;
  }
  if (hire.employment_entity === "rolla") {
    return `/teams/create/rolla/${hire.hire_id}`;
  }
  return `/teams/create/company/${hire.hire_id}`;
};
