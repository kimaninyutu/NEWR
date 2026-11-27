import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ActionFooter } from "../../common/action-footer";
import { availableEmployees, type AvailableEmployee } from "../payruns/data";
import { AddEmployeeModal } from "../payruns/modals/add-employee-modal";
import { AddTeamIllustration } from "./illustrations";
import { StepLayout } from "./step-layout";

interface TeamStepProps {
  members: AvailableEmployee[];
  onMembersChange: (members: AvailableEmployee[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

const columns: { key: keyof AvailableEmployee; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "employmentType", label: "Employment Type" },
  { key: "country", label: "Country" },
  { key: "currency", label: "Currency" },
  { key: "payType", label: "Pay Type" },
  { key: "role", label: "Role" },
];

const TeamTable = ({ members }: { members: AvailableEmployee[] }) => (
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

  const openAddMember = () =>
    openModal(
      <AddEmployeeModal
        existingIds={members.map((member) => member.id)}
        onAdd={(added) => {
          const addedIds = new Set(added.map((employee) => employee.id));
          const newMembers = availableEmployees.filter((employee) =>
            addedIds.has(employee.id),
          );
          onMembersChange([...members, ...newMembers]);
        }}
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
          <Button size="SMALL"  onClick={openAddMember}>
            Add team member
          </Button>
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
