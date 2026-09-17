import { format, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { humanizeKey } from "@/utils/utils";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";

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
        .map((a) => `${a.name} (${hire.compensation?.currency} ${a.amount})`)
        .join(", ")
    : undefined;

const getTimeOff = (
  hire: Hire,
  key: "annual_leave_days" | "sick_leave_days",
) => {
  const value = hire.compensation?.time_off?.[key];
  return value !== undefined && value !== null ? `${value} Days` : undefined;
};

export const JobDetailsTab = ({ hire }: { hire: Hire }) => (
  <div className="space-y-6 bg-white border border-[#EBEBEF] rounded">
    <DetailCard
      className="bg-transparent border-none"
      title="Employment Details"
      onEdit={() => console.log("Edit employment details")}>
      <DetailGrid>
        <DetailField label="Job Title" value={hire.job_title} />
        <DetailField label="Department" value={hire.department} />
        <DetailField label="Manager" value={hire.manager_name} />
        <DetailField
          label="Employment Type"
          value={humanizeKey(hire.employment_type)}
        />
        <DetailField label="Employee ID" value={hire.employee_id} />
        <DetailField label="Work Type" value={humanizeKey(hire.work_type)} />
        <DetailField label="Start Date" value={formatDate(hire.start_date)} />
        <DetailField label="Working Hours" value={getWorkingHours(hire)} />
        <DetailField label="Work Days" value={getWorkDays(hire)} />
        <DetailField label="Daily Start Time" value={hire.daily_start_time} />
        <DetailField label="Daily End Time" value={hire.daily_end_time} />
      </DetailGrid>
    </DetailCard>

    <DetailCard
      className="bg-transparent border-none"
      title="Compensation Details"
      onEdit={() => console.log("Edit compensation details")}>
      <DetailGrid>
        <DetailField
          label="Pay Rate"
          value={
            hire.compensation
              ? `${hire.compensation.currency} ${hire.compensation.amount}`
              : undefined
          }
        />
        <DetailField
          label="Pay Frequency"
          value={humanizeKey(hire.compensation?.pay_frequency)}
        />
        <DetailField
          label="Sign Up Bonus"
          value={hire.compensation?.signup_bonus}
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
  </div>
);
