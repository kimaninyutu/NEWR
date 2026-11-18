import { useModal } from "@/utils/hooks/useModal";
import { adjustmentTypeOptions } from "../data";
import { AddLineItemForm, type NewLineItem } from "./add-line-item-form";
import { PayrunStatusModal } from "./payrun-status-modal";

export interface Adjustment {
  /** One of `adjustmentTypeOptions`: Earnings, Benefits or Deductions. */
  type: string;
  name: string;
  amount: number;
  /** Also apply the adjustment to future pay runs. */
  recurring: boolean;
}

interface AddAdjustmentModalProps {
  /** Called once the "Adjustment Added" confirmation is dismissed. */
  onAdded?: (adjustment: Adjustment) => void;
}

const toAdjustment = (item: NewLineItem): Adjustment => ({
  type: item.type ?? adjustmentTypeOptions[0].value,
  name: item.label,
  amount: Number.parseFloat(item.amount.replace(/[^\d.]/g, "")) || 0,
  recurring: item.toggled,
});

/** "Add Adjustments" dialog for a pay run or a single employee's pay. */
export const AddAdjustmentModal = ({ onAdded }: AddAdjustmentModalProps) => {
  const { openModal, closeModal } = useModal();

  const confirm = (item: NewLineItem) => {
    const adjustment = toAdjustment(item);
    openModal(
      <PayrunStatusModal
        title="Adjustment Added"
        message={`You have successfully added ${adjustment.name.toLowerCase()} ${adjustment.type.toLowerCase()} to employee's payment`}
        onDone={() => onAdded?.(adjustment)}
      />,
    );
  };

  return (
    <AddLineItemForm
      title="Add Adjustments"
      actionLabel="Add Adjustment"
      toggle={{
        label: "Make this a recurring adjustment",
        helperText: "Apply this adjustment to future payruns.",
      }}
      typeField={{ label: "Adjustment Type", options: adjustmentTypeOptions }}
      onCancel={closeModal}
      onSubmit={confirm}
    />
  );
};
