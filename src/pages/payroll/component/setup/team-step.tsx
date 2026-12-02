import { useMemo } from "react";
import { useBusinessRead } from "@/api/hooks/use-business-read";
import { businessApi } from "@/api/services/business-api.service";
import Button from "@/components/shared/form/button";
import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { ActionFooter } from "../../common/action-footer";
import { AddEmployeeModal } from "../payruns/modals/add-employee-modal";
import { AddTeamIllustration } from "./illustrations";
import { StepLayout } from "./step-layout";
import { teamMemberFromHire, type TeamMember } from "../payruns/team-members";

interface TeamStepProps {
  members: TeamMember[];
  onMembersChange: (members: TeamMember[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

// Payroll pays active hires only. One page covers the team for now.
const ACTIVE_HIRES = { status: "active", limit: 100 };

const columns: { key: keyof TeamMember; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "employmentType", label: "Employment Type" },
  { key: "country", label: "Country" },
  { key: "currency", label: "Currency" },
  { key: "payType", label: "Pay Type" },
  { key: "role", label: "Role" },
];

const TeamTable = ({ members }: { members: TeamMember[] }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[720px] text-center body-md text-[#363146]">
      <thead className="bg-[#F8FAFC]">
        <tr>
          {columns.map((column) => (
            <th key={column.key} className="px-3 py-3 font-medium">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {members.map((member, index) => (
          <tr key={member.id} className={index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
            {columns.map((column) => (
              <td key={column.key} className="px-3 py-4">
                {member[column.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const TeamStep = ({ members, onMembersChange, onBack, onContinue }: TeamStepProps) => {
  const { openModal } = useModal();
  const hires = useBusinessRead<{ hires: Hire[] }>(
    businessApi.read,
    "hires",
    ACTIVE_HIRES,
  );
  const candidates = useMemo(
    () => hires.data?.hires.map(teamMemberFromHire) ?? [],
    [hires.data],
  );

  const openAddMember = () =>
    openModal(
      <AddEmployeeModal
        employees={candidates}
        existingIds={members.map((member) => member.id)}
        onAdd={(added) => onMembersChange([...members, ...added])}
      />,
    );

  if (members.length === 0) {
    return (
      <StepLayout
        title="Add your team"
        descriptionClassName="max-w-[295px] mx-auto"
        description="Before you can run payroll, you'll need to add the employees you want to pay. ">
        <div className="mt-16 flex flex-col items-center gap-8">
          <AddTeamIllustration />
          {hires.error ? (
            <ReadError error={hires.error} onRetry={hires.reload} />
          ) : (
            <Button size="SMALL" disabled={hires.loading} onClick={openAddMember}>
              Add team member
            </Button>
          )}
        </div>
      </StepLayout>
    );
  }

  return (
    <StepLayout
      title="Your team is ready"
      description="Your team members have been added. You can continue setting up payroll"
      footer={<ActionFooter onBack={onBack} onPrimary={onContinue} />}>
      <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="body-md text-[#1D1A27]">Employee ({members.length})</h2>
          <button
            type="button"
            onClick={openAddMember}
            className="body-xs-semibold text-[#3C329D]">
            Add team member
          </button>
        </div>
        <TeamTable members={members} />
      </article>
    </StepLayout>
  );
};
