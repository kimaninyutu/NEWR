import { useModal } from "@/utils/hooks/useModal";
import { adjustmentTypeOptions } from "../data";
import { AddLineItemForm, type NewLineItem } from "./add-line-item-form";
import { PayrunStatusModal } from "./payrun-status-modal";

/**
 * "Add Adjustments" dialog reachable from the Active Pay Run card and from
 * the per-employee row menu on the Edit Pay Run screen.
 */
export const AddAdjustmentModal = () => {
  const { openModal, closeModal } = useModal();

  const handleSubmit = (item: NewLineItem) => {
    const noun = (item.type ?? "adjustment").toLowerCase();
    openModal(
      <PayrunStatusModal
        title="Adjustment Added"
        message={`You have successfully added ${item.label.toLowerCase()} ${noun} to employee's payment`}
      />,
    );
  };

  return (
    <AddLineItemForm
      title="Add Adjustments"
      actionLabel="Add Adjustment"
      helperText="Apply this adjustment only to the upcoming pay run schedule"
      typeField={{ label: "Adjustment Type", options: adjustmentTypeOptions }}
      onCancel={closeModal}
      onSubmit={handleSubmit}
    />
  );
};
