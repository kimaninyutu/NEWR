import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { type ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import Select from "@/components/shared/form/select";

const ContractDetailsStep = () => {
  const metadata = useHiringMetadata();
  const {
    register,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<ContractorFullType>();
  const engagement =
    useWatch({ control, name: "engagement_type" }) || "fixed_term";

  return (
    <div className="space-y-5">
      <Input
        label="Job Title/Service Provided"
        optional
        placeholder="Product Designer"
        errorMessage={errors.job_title?.message}
        {...register("job_title")}
      />

      <Input
        label="Department"
        placeholder="Design"
        optional
        errorMessage={errors.department?.message}
        {...register("department")}
      />
      <Input
        label="Manager"
        placeholder="John Smith"
        optional
        errorMessage={errors.manager_name?.message}
        {...register("manager_name")}
      />
      <Textarea
        label="Scope of Work"
        placeholder="Describe the scope of work"
        optional
        rows={4}
        className="rounded-[3px] border-[#DFDFEA] bg-white"
        errorMessage={errors.job_description?.message}
        {...register("job_description")}
      />

      <div className="pt-2">
        <Controller
          name="engagement_type"
          control={control}
          render={({ field }) => (
            <Select
              label="Engagement Details"
              name={field.name}
              options={selectOptions(metadata.engagement_types)}
              value={field.value || "fixed_term"}
              onChange={(event) => {
                field.onChange(event);
                setValue("end_date", "");
                setValue("project_name", "");
                setValue("expected_completion_date", "");
                clearErrors([
                  "end_date",
                  "project_name",
                  "expected_completion_date",
                ]);
              }}
              errorMessage={errors.engagement_type?.message}
            />
          )}
        />
      </div>
      <Input
        label="Start Date"
        optional
        type="date"
        placeholder="DD/MM/YYYY"
        errorMessage={errors.start_date?.message}
        {...register("start_date")}
      />

      {engagement === "fixed_term" && (
        <Input
          label="End Date"
          optional
          type="date"
          placeholder="DD/MM/YYYY"
          errorMessage={errors.end_date?.message}
          {...register("end_date")}
        />
      )}
      {(engagement === "project_based" || engagement === "ongoing") && (
        <>
          <Input
            label="Project Name or Deliverable"
            placeholder="Design"
            optional
            errorMessage={errors.project_name?.message}
            {...register("project_name")}
          />
          <Input
            label="Expected Completion Date"
            type="date"
            optional
            errorMessage={errors.expected_completion_date?.message}
            {...register("expected_completion_date")}
          />
        </>
      )}
      <Input
        label="Notice Period"
        placeholder="10 Days"
        optional
        errorMessage={errors.notice_period?.message}
        {...register("notice_period")}
      />
    </div>
  );
};

export default ContractDetailsStep;
