import type { TeamMember } from "@/data/team-fake-data";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";

export const JobDetailsTab = ({ member }: { member: TeamMember }) => (
  <div className="space-y-6 bg-white border border-[#EBEBEF] rounded">
    <DetailCard
      className="bg-transparent border-none"
      title="Employment Details"
      onEdit={() => console.log("Edit employment details")}>
      <DetailGrid>
        <DetailField label="Job Title" value={member.employment.jobTitle} />
        <DetailField label="Department" value={member.employment.department} />
        <DetailField label="Manager" value={member.employment.manager} />
        <DetailField
          label="Employment Type"
          value={member.employment.employmentType}
        />
        <DetailField label="Employee ID" value={member.employment.employeeId} />
        <DetailField label="Work Type" value={member.employment.workType} />
        <DetailField label="Start Date" value={member.employment.startDate} />
        <DetailField
          label="Working Hours"
          value={member.employment.workingHours}
        />
        <DetailField label="Work Days" value={member.employment.workDays} />
        <DetailField
          label="Daily Start Time"
          value={member.employment.dailyStartTime}
        />
        <DetailField
          label="Daily End Time"
          value={member.employment.dailyEndTime}
        />
      </DetailGrid>
    </DetailCard>

    <DetailCard
      className="bg-transparent border-none"
      title="Compensation Details"
      onEdit={() => console.log("Edit compensation details")}>
      <DetailGrid>
        <DetailField
          label="Annual Salary"
          value={member.compensation.annualSalary}
        />
        <DetailField
          label="Pay Frequency"
          value={member.compensation.payFrequency}
        />
        <DetailField
          label="Sign Up Bonus"
          value={member.compensation.signUpBonus}
        />
        <DetailField
          label="Fixed Allowance"
          value={member.compensation.fixedAllowance}
        />
        <DetailField
          label="Additional Allowance"
          value={member.compensation.additionalAllowance}
        />
        <DetailField
          label="Annual Leave"
          value={member.compensation.annualLeave}
        />
        <DetailField label="Sick Leave" value={member.compensation.sickLeave} />
        <DetailField
          label="Personal Leave"
          value={member.compensation.personalLeave}
        />
        <DetailField
          label="Paternity Leave"
          value={member.compensation.paternityLeave}
        />
        <DetailField
          label="Parental Leave"
          value={member.compensation.parentalLeave}
        />
        <DetailField
          label="Tools and Devices"
          value={member.compensation.toolsAndDevices}
        />
        <DetailField
          label="Healthcare Plan"
          value={member.compensation.healthcarePlan}
        />
        <DetailField
          label="Pension Plan"
          value={member.compensation.pensionPlan}
        />
      </DetailGrid>
    </DetailCard>
  </div>
);
