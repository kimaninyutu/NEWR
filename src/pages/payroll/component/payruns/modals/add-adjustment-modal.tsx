import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type {
  CreateAdjustmentRequest,
  PayrollAdjustmentKind,
  PayrollScheduleDetail,
} from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../../common/payroll-loading";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { paySections } from "../data";
import { AddLineItemForm, type LineItemSelect, type NewLineItem } from "./add-line-item-form";
import { PayrunStatusModal } from "./payrun-status-modal";

interface AddAdjustmentModalProps {
  scheduleId: string;
  /** The employee it is for; without one the form asks, listing the schedule's team. */
  hireId?: string;
  /** Called as soon as the adjustment is added, so the caller re-reads the run. */
  onAdded?: () => void;
}

const typeSelect: LineItemSelect = {
  name: "kind",
  label: "Adjustment Type",
  options: paySections.map(({ title, kind }) => ({ label: title, value: kind })),
  defaultValue: paySections[0].kind,
};

/** "Add Adjustments" for one employee on a schedule's upcoming run. */
export const AddAdjustmentModal = ({ scheduleId, hireId, onAdded }: AddAdjustmentModalProps) => {
  const { openModal, closeModal } = useModal();
  const payroll = usePayrollApi();
  const team = usePayrollRead<{ schedule: PayrollScheduleDetail }>(
    hireId ? null : `schedules/${encodeURIComponent(scheduleId)}`,
  );

  const add = async ({ label, amount, oneTime, choices }: NewLineItem) => {
    const kind = choices.kind as PayrollAdjustmentKind;
    const body: CreateAdjustmentRequest = {
      schedule_id: scheduleId,
      hire_id: hireId ?? choices.employee,
      kind,
      name: label,
      amount,
      one_time: oneTime,
    };
    await payroll.post("adjustments", body);
    onAdded?.();
    const section = paySections.find((item) => item.kind === kind) ?? paySections[0];
    openModal(
      <PayrunStatusModal
        title="Adjustment Added"
        message={`You have successfully added ${label.toLowerCase()} ${section.title.toLowerCase()} to employee's payment`}
      />,
    );
  };

  if (!hireId && !team.data) {
    return (
      <div className="w-[calc(100vw-32px)] max-w-[374px] rounded-sm bg-white px-4 py-3 shadow-xl">
        {team.error ? (
          <ReadError error={team.error} onRetry={team.reload} />
        ) : (
          <PayrollLoading label="Loading employees" />
        )}
      </div>
    );
  }

  const employeeSelect: LineItemSelect[] = team.data
    ? [
        {
          name: "employee",
          label: "Employee",
          options: team.data.schedule.employees.map((employee) => ({
            label: employee.full_name ?? employee.email ?? employee.hire_id,
            value: employee.hire_id,
          })),
        },
      ]
    : [];

  return (
    <AddLineItemForm
      title="Add Adjustments"
      actionLabel="Add Adjustment"
      toggle={{
        label: "Make this a recurring adjustment",
        helperText: "Apply this adjustment to future payruns.",
        turnsOn: "recurring",
      }}
      selects={[...employeeSelect, typeSelect]}
      onCancel={closeModal}
      onSubmit={add}
    />
  );
};
