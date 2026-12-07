import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import Button from "@/components/shared/form/button";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";

import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Textarea from "@/components/shared/form/textarea";
import { WeekdaysSelect } from "@/pages/teams/common/weekdays-select";
import { isOvernightShift } from "@/pages/teams/common/hire-display";
import type { HireDepartment } from "@/utils/lib/types/hiring.types";

const EmploymentDetailsStep = ({
  departments = [],
  onDepartmentAdded,
}: {
  departments?: HireDepartment[];
  onDepartmentAdded?: (name: string) => Promise<HireDepartment | null>;
}) => {
  const metadata = useHiringMetadata();
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<EmployeeCompanyFullType>();

  const workingDays = watch("working_days") ?? [];
  const department = watch("department");
  const departmentId = watch("department_id");
  const dailyStart = watch("daily_start_time");
  const dailyEnd = watch("daily_end_time");
  const [newDepartment, setNewDepartment] = useState("");
  const [isAddingDepartment, setIsAddingDepartment] = useState(false);
  const departmentDialog = useRef<HTMLDialogElement>(null);
  const addDepartmentButton = useRef<HTMLButtonElement>(null);
  const departmentOptions = [
    ...departments,
    ...(department && !departments.some((item) => item.name === department)
      ? [{ id: departmentId ?? "", name: department }]
      : []),
  ].map((item) => ({ label: item.name, value: item.id }));

  const closeDepartmentDialog = () => {
    departmentDialog.current?.close();
    addDepartmentButton.current?.focus();
  };

  const addDepartment = async () => {
    const name = newDepartment.trim();
    if (!name || !onDepartmentAdded || isAddingDepartment) return;
    setIsAddingDepartment(true);
    try {
      const created = await onDepartmentAdded(name);
      if (!created) return;
      setValue("department", created.name, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("department_id", created.id, {
        shouldDirty: true,
        shouldValidate: true,
      });
      closeDepartmentDialog();
    } finally {
      setIsAddingDepartment(false);
    }
  };

  return (
    <div className="space-y-5">
      <Input
        label="Job Title"
        placeholder="Product Designer"
        errorMessage={errors.job_title?.message}
        {...register("job_title")}
      />

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label
            htmlFor="department"
            className="text-xs font-semibold text-[#363146] md:text-sm"
          >
            Department
          </label>
          <button
            ref={addDepartmentButton}
            type="button"
            className="rounded bg-[#EEEEF4] px-2 py-1 text-xs font-medium text-[#363146]"
            onClick={() => {
              setNewDepartment("");
              departmentDialog.current?.showModal();
            }}
          >
            Add Department
          </button>
        </div>
        <Controller
          name="department_id"
          control={control}
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              options={departmentOptions}
              placeholder="Select Department"
              errorMessage={errors.department?.message}
              onChange={(event) => {
                const id = event.target.value;
                const selected = departments.find((item) => item.id === id);
                field.onChange(id);
                setValue("department", selected?.name ?? "", {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          )}
        />
      </div>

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
        className="min-h-[120px] rounded border-[#DFDFEA] bg-white px-[10px]"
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
            options={selectOptions(metadata.employment_types)}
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
            options={selectOptions(metadata.work_types)}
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
        options={selectOptions(metadata.weekdays)}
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
          errorMessage={errors.daily_start_time?.message}
        />
        <Input
          label="Daily End Time"
          type="time"
          optional
          {...register("daily_end_time")}
          errorMessage={errors.daily_end_time?.message}
          helperText={
            isOvernightShift(dailyStart, dailyEnd)
              ? "Ends the next day"
              : undefined
          }
        />
      </div>
      <dialog
        ref={departmentDialog}
        aria-labelledby="add-department-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[360px] rounded bg-white p-6 text-[#363146] shadow-xl backdrop:bg-black/20"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDepartmentDialog();
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="add-department-title" className="text-sm font-semibold">
            Add Department
          </h2>
          <button
            type="button"
            aria-label="Close Add Department"
            onClick={closeDepartmentDialog}
            className="text-xl leading-none text-[#F04C4C]"
          >
            ×
          </button>
        </div>
        <Input
          name="new_department"
          aria-label="Department name"
          placeholder="Design"
          autoFocus
          value={newDepartment}
          onChange={(event) => setNewDepartment(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addDepartment();
            }
          }}
          className="focus:border-[#3C329D]"
        />
          <Button
            className="mt-4 w-full"
            disabled={!newDepartment.trim() || isAddingDepartment}
            onClick={addDepartment}
        >
          Done
        </Button>
      </dialog>
    </div>
  );
};

export default EmploymentDetailsStep;
