import { FormProvider, useForm, type FieldErrors } from "react-hook-form";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import { initialValues } from "../contractor-defaults";
import {
  contractorErrors,
  personalFields,
  type BulkContractor,
} from "../bulk-contractors";
import PersonalDetailsStep from "./personal-details-step";
import { useEffect } from "react";

export default function BulkContractorEditor({
  row,
  rows,
  onClose,
  onSave,
}: {
  row: BulkContractor;
  rows: BulkContractor[];
  onClose: () => void;
  onSave: (row: BulkContractor) => void;
}) {
  const updatedRow = (values: ContractorFullType): BulkContractor => ({
    ...row,
    ...Object.fromEntries(
      personalFields.map((field) => [field, values[field]]),
    ),
  });
  const methods = useForm<ContractorFullType>({
    defaultValues: { ...initialValues, ...row },
    mode: "onChange",
    resolver: (values) => {
      const validationErrors = contractorErrors(updatedRow(values), rows);
      const errors: FieldErrors<ContractorFullType> = {};
      personalFields.forEach((field) => {
        const message = validationErrors.get(field);
        if (message) errors[field] = { type: "validate", message };
      });
      return validationErrors.size
        ? { values: {}, errors }
        : { values, errors: {} };
    },
  });
  useEffect(() => {
    void methods.trigger();
  }, [row, rows, methods]);
  return (
    <Modal
      isOpen
      onClose={onClose}
      className="max-w-[440px] rounded-[3px]"
      overlayClassName="bg-black/20 backdrop-blur-none"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit((values) =>
            onSave(updatedRow(values)),
          )}
          className="max-h-[90vh] overflow-y-auto p-6 body-sm text-(--color-text-body)"
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="body-md-semibold">Contractor Details</h2>
            <button
              type="button"
              aria-label="Close contractor details"
              onClick={onClose}
            >
              <CloseIcon color="var(--color-text-error)" />
            </button>
          </div>
          <PersonalDetailsStep contractorType="individual" />
          <div className="mt-6 grid grid-cols-2 gap-6">
            <Button size="SMALL" color="WHITE" onClick={onClose}>
              Cancel
            </Button>
            <Button size="SMALL" type="submit">
              Save
            </Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
