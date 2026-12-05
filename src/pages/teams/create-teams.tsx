import { hires, entities, stepCopy, type Step } from "./team-selection-options";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { Link, useLocation, useNavigate } from "react-router";
import {
  useForm,
  useWatch,
  FormProvider,
  type DefaultValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/shared/form/button";
import { ArrowLeft, UploadIcon } from "@/components/shared/icons";
import CreateTeamCard from "./common/create-team-card";
import {
  teamRegistrationSchema,
  type TeamRegistrationType,
  type HireType,
  type EntityType,
} from "@/utils/lib/form-validation/team-registration-validation";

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

  const { control, setValue } = methods;
  const hireType = useWatch({ control, name: "hire_type" });
  const entity = useWatch({ control, name: "entity" });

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
        navigate(teamRoutes.selectEntity);
        return;
      }

      if (hireType === "contractor") {
        navigate(teamRoutes.selectContractor);
      }

      return;
    }

    if (!availableEntities.some(({ id }) => id === entity)) return;

    switch (entity) {
      case "individual":
        navigate(teamRoutes.individualContractor);
        return;
      case "business":
        navigate(teamRoutes.businessContractor);
        return;
      case "rolla":
        navigate(teamRoutes.rollaEntity, {
          state: { employmentEntity: "rolla" },
        });
        return;
      case "company":
        navigate(teamRoutes.companyEntity, {
          state: { employmentEntity: "business" },
        });
        return;
    }
  };

  const handleBack = () => {
    if (step !== "hire") {
      navigate(teamRoutes.create);
      setValue("entity", undefined);
      return;
    }

    navigate(teamRoutes.list);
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
          className="mb-8 flex items-center rounded p-1 text-(--color-icon-default) transition-colors hover:bg-(--color-secondary) hover:text-(--color-icon-hover) focus-visible:outline-2 focus-visible:outline-(--color-focus)"
        >
          <ArrowLeft />
        </button>

        <div className="flex flex-col items-center justify-center">
          <div className="my-12 flex w-full max-w-[520px] flex-col items-center justify-center space-y-4 text-center sm:my-16">
            <h5 className="h5 font-semibold text-(--color-text-heading) text-center">
              {heading}
            </h5>

            <p className="body-md text-(--color-text-body)">{sub}</p>
          </div>

          <div className="grid w-full max-w-[620px] grid-cols-1 justify-items-center gap-5 sm:grid-cols-2">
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

          {step === "contractor" && (
            <Link
              to={teamRoutes.bulkContractors}
              className="mt-12 flex items-center gap-3 body font-medium text-(--color-text-active) [&_svg]:size-5 [&_path]:stroke-current"
            >
              <UploadIcon />
              Import contractors in bulk
            </Link>
          )}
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
