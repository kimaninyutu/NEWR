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
  value ? format(parseISO(value), "d MMMM yyyy") : undefined;

const WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

// Three or more consecutive days read as a range ("Monday - Friday");
// anything else is listed.
const getWorkDays = (days: string[]) => {
  const indexes = days
    .map((day) => WEEK.indexOf(day.toLowerCase()))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b);
  if (!indexes.length) return undefined;
  const consecutive = indexes.every(
    (index, i) => i === 0 || index === indexes[i - 1] + 1,
  );
  return consecutive && indexes.length > 2
    ? `${humanizeKey(WEEK[indexes[0]])} - ${humanizeKey(WEEK[indexes[indexes.length - 1]])}`
    : indexes.map((index) => humanizeKey(WEEK[index])).join(", ");
};

const getAllowances = (hire: Hire, type: string) => {
  const list = hire.compensation?.allowances.filter((a) => a.type === type);
  return list?.length
    ? list
        .map(
          (a) =>
            `${a.name} (${formatHireAmount(hire.compensation?.currency, a.amount)})`,
        )
        .join(", ")
    : "None added";
};

const days = (value?: number | null) =>
  value !== undefined && value !== null
    ? `${value} ${value === 1 ? "Day" : "Days"}`
    : undefined;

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
  const comp = hire.compensation;
  const timeOff = comp?.time_off;
  const isEmployee = hire.worker_type !== "contractor";
  const dentalCode = comp?.t4_dental_code;

  return (
    <div className="rounded border border-[#EBEBEF] bg-white">
      <DetailCard
        divided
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
          <DetailField
            label="Working Hours Per Week"
            value={
              hire.working_hours_per_week
                ? `${hire.working_hours_per_week} hours`
                : undefined
            }
          />
          <DetailField
            label="Working Days"
            value={getWorkDays(hire.working_days)}
          />
          <DetailField
            label="Daily Start Time"
            value={formatHireTime(hire.daily_start_time)}
          />
          <DetailField
            label="Daily End Time"
            value={formatHireEndTime(hire.daily_start_time, hire.daily_end_time)}
          />
          {hire.end_date && (
            <DetailField label="End Date" value={formatDate(hire.end_date)} />
          )}
          {!isEmployee && (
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
          <DetailField label="Job Description" value={hire.job_description} />
        </DetailGrid>
      </DetailCard>

      <DetailCard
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
            label="Compensation Type"
            value={
              isEmployee
                ? (metadata.compensation_types.find(
                    (option) => option.key === comp?.type,
                  )?.label ?? humanizeKey(comp?.type))
                : (metadata.contract_types.find(
                    (option) => option.key === comp?.contract_type,
                  )?.label ?? humanizeKey(comp?.contract_type))
            }
          />
          <DetailField
            label={getHireRateLabel(hire.worker_type, comp)}
            value={formatHireAmount(comp?.currency, comp?.amount)}
          />
          {comp?.contract_type !== "pay_as_you_go" && (
            <DetailField
              label="Pay Frequency"
              value={
                metadata.pay_frequencies.find(
                  (option) => option.key === comp?.pay_frequency,
                )?.label ?? humanizeKey(comp?.pay_frequency)
              }
            />
          )}
          <DetailField
            label="Sign Up Bonus"
            value={formatHireAmount(comp?.currency, comp?.signup_bonus)}
          />
          {isEmployee && (
            <>
              <DetailField
                label="Fixed Allowance"
                value={getAllowances(hire, "fixed")}
              />
              <DetailField
                label="Additional Allowance"
                value={getAllowances(hire, "additional")}
              />
              <DetailField
                label="Annual Leave (Vacation)"
                value={days(timeOff?.annual_leave_days)}
              />
              <DetailField
                label="Sick Leave"
                value={days(timeOff?.sick_leave_days)}
              />
              <DetailField
                label="Personal Leave"
                value={days(timeOff?.personal_leave_days)}
              />
              <DetailField
                label="Maternity Leave"
                value={days(timeOff?.maternity_leave_days)}
              />
              <DetailField
                label="Paternity Leave"
                value={days(timeOff?.paternity_leave_days)}
              />
              <DetailField
                label="Parental Leave"
                value={days(timeOff?.parental_leave_days)}
              />
            </>
          )}
          <DetailField
            label="Termination Notice"
            value={days(comp?.termination_notice_days)}
          />
          {isEmployee && (
            <>
              <DetailField
                label="Probation Period"
                value={days(comp?.probation_period_days)}
              />
              <DetailField
                label="Deductions and Contributions"
                value={
                  comp?.deductions.length
                    ? comp.deductions.map((d) => d.name).join(", ")
                    : "None added"
                }
              />
              <DetailField
                label="Dental Benefit Access"
                value={
                  dentalCode !== null && dentalCode !== undefined
                    ? `Code ${dentalCode}`
                    : undefined
                }
              />
            </>
          )}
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
