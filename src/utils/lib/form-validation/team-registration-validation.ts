import { z } from "zod";

export const HIRE_TYPES = ["employee", "contractor"] as const;
export const ENTITY_TYPES = ["rolla", "company", "individual", "business"] as const;

export type HireType = (typeof HIRE_TYPES)[number];
export type EntityType = (typeof ENTITY_TYPES)[number];

// --- Team Registration (who to add + hiring entity) ---
export const teamRegistrationSchema = z.object({
  hire_type: z.enum(HIRE_TYPES, {
    error: "Please select who you would like to add",
  }),
  entity: z
    .enum(ENTITY_TYPES, { error: "Please select a hiring entity" })
    .optional(),
});

export type TeamRegistrationType = z.infer<typeof teamRegistrationSchema>;
