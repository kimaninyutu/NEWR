import { Controller, useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  EMPLOYMENT_TYPES,
  WORK_TYPES,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import FileInput from "@/components/shared/form/file-input";

const ContractDetailsStep = () => {
  const {
    register,
    control,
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

      <Input
        label="Department"
        placeholder="Enter Department"
        errorMessage={errors.department?.message}
        {...register("department")}
      />

      <Input
        label="Manager"
        placeholder="Enter Manager Name"
        optional
        {...register("manager")}
      />

      <Controller
        name="job_description_file"
        control={control}
        render={({ field }) => (
          <FileInput
            label="Job Description"
            name="job_description_file"
            placeholder="Upload Document"
            formatHint="JPG, PNG or PDF (max 5MB)"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={(files) => field.onChange(files?.[0] ?? null)}
          />
        )}
      />

      <Controller
        name="employment_type"
        control={control}
        render={({ field }) => (
          <Select
            label="Employment Type"
            name="employment_type"
            options={EMPLOYMENT_TYPES}
            placeholder="Full Time"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.employment_type?.message}
          />
        )}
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

      <Controller
        name="work_type"
        control={control}
        render={({ field }) => (
          <Select
            label="Work Type"
            name="work_type"
            options={WORK_TYPES}
            placeholder="Physical"
            value={field.value}
            onChange={field.onChange}
            errorMessage={errors.work_type?.message}
          />
        )}
      />

      <Input
        label="Employee ID"
        placeholder="DMH-112"
        optional
        {...register("employee_id")}
      />

      <Input
        label="Working Hours Per Week"
        type="number"
        placeholder="40"
        optional
        {...register("working_hours_per_week")}
      />

      <Input
        label="Working Days"
        placeholder="Monday-Friday"
        optional
        {...register("working_days")}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Daily Start Time"
          type="time"
          optional
          {...register("daily_start_time")}
        />
        <Input
          label="Daily End Time"
          type="time"
          optional
          {...register("daily_end_time")}
        />
      </div>
    </div>
  );
};

export default ContractDetailsStep;
