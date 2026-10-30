import type {
  HireType,
  EntityType,
} from "@/utils/lib/form-validation/team-registration-validation";
export type Step = "hire" | "entity" | "contractor";

export const hires: {
  id: HireType;
  title: string;
  info: string;
  imgUrl: string;
}[] = [
  {
    id: "employee",
    title: "An Employee",
    info: "This person works for my company. They are hired through Rolla’s entity or my own",
    imgUrl: "/assets/teams-icon-active.svg",
  },
  {
    id: "contractor",
    title: "Contractor",
    info: "This self-employed person works with my company independently",
    imgUrl: "/assets/teams-icon-active.svg",
  },
];

export const entities: {
  id: EntityType;
  title: string;
  info: string;
  imgUrl: string;
}[] = [
  {
    id: "rolla",
    title: "Rolla's Entity",
    info: "Rolla will provide employment services and handle the employer's legal obligations.",
    imgUrl: "/assets/rolla-entity.svg",
  },
  {
    id: "company",
    title: "My Company's Entity",
    info: "My company has an entity in the employee's country and will handle the legal obligations.",
    imgUrl: "/assets/entity-active.svg",
  },
  {
    id: "individual",
    title: "Individual",
    info: "An individual is engaged in their own name.",
    imgUrl: "/assets/teams-icon-active.svg",
  },
  {
    id: "business",
    title: "Business",
    info: "A business contractor provides services through a registered business entity.",
    imgUrl: "/assets/business-svg.svg",
  },
];

export const stepCopy = {
  hire: {
    heading: "Who would you like to add?",
    sub: "Add a new member to your team",
  },
  entity: {
    heading: "Are you hiring via Rolla’s entity or your company?",
    sub: "If our company doesn’t have a legal entity in the country you’re hiring from use Rolla",
  },
  contractor: {
    heading: "Who are you engaging?",
    sub: "Select the contractor you want to add",
  },
};
