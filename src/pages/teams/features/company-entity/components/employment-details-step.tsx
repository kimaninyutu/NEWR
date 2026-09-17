import { Controller, useFormContext } from "react-hook-form";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  EMPLOYMENT_TYPES,
  WORK_TYPES,
} from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Textarea from "@/components/shared/form/textarea";
import { WeekdaysSelect } from "@/pages/teams/common/weekdays-select";

const EmploymentDetailsStep = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

  const workingDays = watch("working_days") ?? [];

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
        optional
        {...register("department")}
      />

      <Input
        label="Manager"
        placeholder="Enter Manager Name"
        optional
        {...register("manager")}
        errorMessage={errors.manager?.message}
      />

      <Textarea
        label="Job Description"
        placeholder="Describe the role and responsibilities"
        optional
        {...register("job_description")}
        errorMessage={errors.job_description?.message}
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
        errorMessage={errors.employee_id?.message}
      />

      <Input
        label="Working Hours Per Week"
        type="number"
        placeholder="40"
        optional
        {...register("working_hours_per_week")}
        errorMessage={errors.working_hours_per_week?.message}
      />

      <WeekdaysSelect
        value={workingDays}
        onChange={(days) =>
          setValue("working_days", days, { shouldDirty: true })
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Daily Start Time"
          type="time"
          optional
          {...register("daily_start_time")}
          errorMessage={errors.daily_end_time?.message}
        />
        <Input
          label="Daily End Time"
          type="time"
          optional
          {...register("daily_end_time")}
          errorMessage={errors.daily_end_time?.message}
        />
      </div>
    </div>
  );
};

export default EmploymentDetailsStep;
