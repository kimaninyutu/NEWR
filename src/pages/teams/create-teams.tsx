import { useLocation, useNavigate } from "react-router";
import { useForm, FormProvider, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/shared/form/button";
import { ArrowLeft } from "@/components/shared/icons";
import CreateTeamCard from "./common/createTeam-card";
import {
  teamRegistrationSchema,
  type TeamRegistrationType,
  type HireType,
  type EntityType,
} from "@/utils/lib/form-validation/team-registration-validation";

type Step = "hire" | "entity" | "contractor";

const hires: {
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

const entities: {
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

const stepCopy = {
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

const initialValues: DefaultValues<TeamRegistrationType> = {
  hire_type: undefined,
  entity: undefined,
};

const CreateTeams = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const pathname = location.pathname.replace(/\/+$/, "");
  const step: Step = pathname.endsWith("/contractor")
    ? "contractor"
    : pathname.endsWith("/entity")
      ? "entity"
      : "hire";
  const availableEntities = entities.filter(({ id }) =>
    step === "contractor"
      ? id === "individual" || id === "business"
      : id === "rolla" || id === "company",
  );

  const methods = useForm<TeamRegistrationType>({
    resolver: zodResolver(teamRegistrationSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { watch, setValue } = methods;
  const hireType = watch("hire_type");
  const entity = watch("entity");

  const handleHireSelect = (id: HireType) => {
    setValue("hire_type", id, { shouldValidate: true });
    setValue("entity", undefined);
  };

  const handleEntitySelect = (id: EntityType) => {
    setValue("entity", id, { shouldValidate: true });
  };

  const handleContinue = () => {
    if (step === "hire") {
      if (hireType === "employee") {
        navigate("/teams/create/entity");
        return;
      }

      if (hireType === "contractor") {
        navigate("/teams/create/contractor");
      }

      return;
    }

    if (!availableEntities.some(({ id }) => id === entity)) return;

    switch (entity) {
      case "individual":
        navigate("/teams/create/contractor/individual");
        return;
      case "business":
        navigate("/teams/create/contractor/business");
        return;
      case "rolla":
        navigate("/teams/create/rolla", {
          state: { employmentEntity: "rolla" },
        });
        return;
      case "company":
        navigate("/teams/create/company", {
          state: { employmentEntity: "business" },
        });
        return;
    }
  };

  const handleBack = () => {
    if (step !== "hire") {
      navigate("/teams/create");
      setValue("entity", undefined);
      return;
    }

    navigate("/teams");
  };

  const { heading, sub } = stepCopy[step];

  const canContinue =
    step === "hire"
      ? Boolean(hireType)
      : availableEntities.some(({ id }) => id === entity);

  return (
    <FormProvider {...methods}>
      <div className="w-full">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          className="mb-8"
        >
          <ArrowLeft />
        </button>

        <div className="flex flex-col items-center justify-center">
          <div className="my-16 flex flex-col items-center justify-center m-auto space-y-4 w-[317px]">
            <h5 className="h5 font-semibold text-(--color-text-heading) text-center">
              {heading}
            </h5>

            <p className="body-md text-(--color-text-body)">{sub}</p>
          </div>

          <div className="flex gap-5">
            {step === "hire"
              ? hires.map((hire) => (
                  <CreateTeamCard
                    key={hire.id}
                    id={hire.id}
                    title={hire.title}
                    info={hire.info}
                    imgUrl={hire.imgUrl}
                    selected={hireType === hire.id}
                    onSelect={() => handleHireSelect(hire.id)}
                  />
                ))
              : availableEntities.map((item) => (
                  <CreateTeamCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    info={item.info}
                    imgUrl={item.imgUrl}
                    selected={entity === item.id}
                    onSelect={() => handleEntitySelect(item.id)}
                  />
                ))}
          </div>

          {canContinue && (
            <div className="mt-12">
              <Button onClick={handleContinue} disabled={!canContinue}>
                Continue
              </Button>
            </div>
          )}
        </div>
      </div>
    </FormProvider>
  );
};

export default CreateTeams;
