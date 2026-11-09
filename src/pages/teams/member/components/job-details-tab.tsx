import { format, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { humanizeKey } from "@/utils/utils";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";
import { useState } from "react";
import EditJobDialog from "./edit-job-dialog";
import { useHiringMetadata } from "../../hooks/hiring-form-context";
import {
  formatHireAmount,
  formatHireEndTime,
  formatHireTime,
  getHireRateLabel,
} from "../../common/hire-display";

const formatDate = (value?: string | null) =>
  value ? format(parseISO(value), "dd/MM/yyyy") : undefined;

const getWorkingHours = (hire: Hire) =>
  hire.working_hours_per_week
    ? `${hire.working_hours_per_week} hours/week`
    : undefined;

const getWorkDays = (hire: Hire) =>
  hire.working_days.length
    ? hire.working_days.map(humanizeKey).join(", ")
    : undefined;

const getAllowances = (hire: Hire) =>
  hire.compensation?.allowances.length
    ? hire.compensation.allowances
        .map(
          (a) =>
            `${a.name} (${formatHireAmount(hire.compensation?.currency, a.amount)})`,
        )
        .join(", ")
    : undefined;

const getTimeOff = (
  hire: Hire,
  key: "annual_leave_days" | "sick_leave_days",
) => {
  const value = hire.compensation?.time_off?.[key];
  return value !== undefined && value !== null ? `${value} Days` : undefined;
};

export const JobDetailsTab = ({
  hire,
  onUpdate,
}: {
  hire: Hire;
  onUpdate: (hire: Hire) => void;
}) => {
  const [editing, setEditing] = useState<"employment" | "compensation" | null>(
    null,
  );
  const metadata = useHiringMetadata();
  return (
    <div className="space-y-6 bg-white border border-[#EBEBEF] rounded">
      <DetailCard
        className="bg-transparent border-none"
        title="Employment Details"
        onEdit={
          hire.status === "active" &&
          metadata.active_editable_fields.some((key) => key !== "compensation")
            ? () => setEditing("employment")
            : undefined
        }
      >
        <DetailGrid>
          <DetailField label="Job Title" value={hire.job_title} />
          <DetailField label="Department" value={hire.department} />
          <DetailField label="Manager" value={hire.manager_name} />
          <DetailField
            label="Employment Type"
            value={
              metadata.employment_types.find(
                (option) => option.key === hire.employment_type,
              )?.label ?? humanizeKey(hire.employment_type)
            }
          />
          <DetailField label="Employee ID" value={hire.employee_id} />
          <DetailField
            label="Work Type"
            value={
              metadata.work_types.find(
                (option) => option.key === hire.work_type,
              )?.label ?? humanizeKey(hire.work_type)
            }
          />
          <DetailField label="Start Date" value={formatDate(hire.start_date)} />
          <DetailField label="End Date" value={formatDate(hire.end_date)} />
          <DetailField label="Job Description" value={hire.job_description} />
          {hire.worker_type === "contractor" && (
            <>
              <DetailField
                label="Project Name"
                value={hire.engagement?.project_name}
              />
              <DetailField
                label="Expected Completion Date"
                value={formatDate(hire.engagement?.expected_completion_date)}
              />
            </>
          )}
          <DetailField label="Working Hours" value={getWorkingHours(hire)} />
          <DetailField label="Work Days" value={getWorkDays(hire)} />
          <DetailField
            label="Daily Start Time"
            value={formatHireTime(hire.daily_start_time)}
          />
          <DetailField
            label="Daily End Time"
            value={formatHireEndTime(hire.daily_start_time, hire.daily_end_time)}
          />
        </DetailGrid>
      </DetailCard>

      <DetailCard
        className="bg-transparent border-none"
        title="Compensation Details"
        onEdit={
          hire.status === "active" &&
          metadata.active_editable_fields.includes("compensation")
            ? () => setEditing("compensation")
            : undefined
        }
      >
        <DetailGrid>
          <DetailField
            label={getHireRateLabel(hire.worker_type, hire.compensation)}
            value={
              hire.compensation
                ? formatHireAmount(
                    hire.compensation.currency,
                    hire.compensation.amount,
                  )
                : undefined
            }
          />
          {hire.compensation?.contract_type !== "pay_as_you_go" && (
            <DetailField
              label="Pay Frequency"
              value={
                metadata.pay_frequencies.find(
                  (option) => option.key === hire.compensation?.pay_frequency,
                )?.label ?? humanizeKey(hire.compensation?.pay_frequency)
              }
            />
          )}
          <DetailField
            label="Sign Up Bonus"
            value={formatHireAmount(
              hire.compensation?.currency,
              hire.compensation?.signup_bonus,
            )}
          />
          <DetailField label="Allowances" value={getAllowances(hire)} />
          <DetailField
            label="Annual Leave"
            value={getTimeOff(hire, "annual_leave_days")}
          />
          <DetailField
            label="Sick Leave"
            value={getTimeOff(hire, "sick_leave_days")}
          />
        </DetailGrid>
      </DetailCard>
      {editing && (
        <EditJobDialog
          hire={hire}
          section={editing}
          onClose={() => setEditing(null)}
          onUpdate={onUpdate}
        />
      )}
    </div>
  );
};
