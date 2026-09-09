import { PlusIcon, SkipIcon, TrashIcon } from "@/components/shared/icons";
import type { Employee } from "../data";
import { RowActionMenu } from "../../../common/row-action-menu";

interface EmployeeRowMenuProps {
  employee: Employee;
  /** Bounding rect of the "⋯" trigger the menu anchors to. */
  anchorRect: DOMRect;
  onClose: () => void;
  onAddAdjustment: () => void;
  onSkipEmployee: () => void;
  onRemoveEmployee: () => void;
}

/** Row action menu for the Edit Pay Run employee table. */
export const EmployeeRowMenu = ({
  anchorRect,
  onClose,
  onAddAdjustment,
  onSkipEmployee,
  onRemoveEmployee,
}: EmployeeRowMenuProps) => (
  <RowActionMenu
    anchorRect={anchorRect}
    onClose={onClose}
    items={[
      {
        key: "adjust",
        label: "Add Adjustments",
        icon: <PlusIcon color="#514A68" />,
        onClick: onAddAdjustment,
      },
      {
        key: "skip",
        label: "Skip Employee",
        icon: <SkipIcon color="#514A68" />,
        onClick: onSkipEmployee,
      },
      {
        key: "remove",
        label: "Remove Employee",
        icon: <TrashIcon />,
        danger: true,
        onClick: onRemoveEmployee,
      },
    ]}
  />
);
