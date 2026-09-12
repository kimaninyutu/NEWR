import { useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";

const ContractDetailsStep = () => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ContractorFullType>();

  return (
    <div className="space-y-5">
      <Input
        label="Job Title"
        placeholder="Enter Job Title"
        errorMessage={errors.job_title?.message}
        {...register("job_title")}
      />

      <Textarea
        label="Job Description"
        placeholder="Describe the scope of work"
        optional
        {...register("job_description")}
      />

      <Input
        label="Start Date"
        type="date"
        placeholder="DD/MM/YYYY"
        errorMessage={errors.start_date?.message}
        {...register("start_date")}
      />

      <Input
        label="End Date"
        type="date"
        placeholder="DD/MM/YYYY"
        optional
        {...register("end_date")}
      />
    </div>
  );
};

export default ContractDetailsStep;
