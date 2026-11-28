import { PlusIcon, SkipIcon, TrashIcon } from "@/components/shared/icons";
import type { Employee } from "../data";
import { RowActionMenu, type RowActionItem } from "../../../common/row-action-menu";

interface EmployeeRowMenuProps {
  employee: Employee;
  /** Bounding rect of the "⋯" trigger the menu anchors to. */
  anchorRect: DOMRect;
  onClose: () => void;
  onAddAdjustment: () => void;
  onSkipEmployee: () => void;
  onIncludeEmployee: () => void;
  onRemoveEmployee: () => void;
}

/**
 * Row action menu for the Edit Pay Run employee table. Adjusting and skipping
 * act on the employee's item on the open run, so they need one; adjusting and
 * removing act on the hire, so they need that too.
 */
export const EmployeeRowMenu = ({
  employee,
  anchorRect,
  onClose,
  onAddAdjustment,
  onSkipEmployee,
  onIncludeEmployee,
  onRemoveEmployee,
}: EmployeeRowMenuProps) => {
  const adjust: RowActionItem = {
    key: "adjust",
    label: "Add Adjustments",
    icon: <PlusIcon color="#514A68" />,
    onClick: onAddAdjustment,
  };
  const runActions: RowActionItem[] = employee.itemId
    ? [
        ...(employee.hireId ? [adjust] : []),
        employee.skipped
          ? {
              key: "include",
              label: "Include Employee",
              icon: <PlusIcon color="#514A68" />,
              onClick: onIncludeEmployee,
            }
          : {
              key: "skip",
              label: "Skip Employee",
              icon: <SkipIcon color="#514A68" />,
              onClick: onSkipEmployee,
            },
      ]
    : [];

  return (
    <RowActionMenu
      anchorRect={anchorRect}
      onClose={onClose}
      items={[
        ...runActions,
        ...(employee.hireId
          ? [
              {
                key: "remove",
                label: "Remove Employee",
                icon: <TrashIcon />,
                danger: true,
                onClick: onRemoveEmployee,
              },
            ]
          : []),
      ]}
    />
  );
};
