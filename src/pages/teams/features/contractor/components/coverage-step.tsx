import { useState } from "react";
import { useFormContext } from "react-hook-form";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import CoverageOptions, { type ContractorCoverage } from "./coverage-options";

export default function CoverageStep() {
  const { setValue } = useFormContext<ContractorFullType>();
  const [added, setAdded] = useState<ContractorCoverage>();
  return (
    <>
      <CoverageOptions
        onAdd={(coverage) => {
          setValue("coverage", coverage, { shouldDirty: true });
          setAdded(coverage);
        }}
      />
      <Modal
        isOpen={!!added}
        onClose={() => setAdded(undefined)}
        className="max-w-[360px] rounded-[3px]"
      >
        <SuccessModal
          isOpen
          title="Coverage preference saved"
          message="This records your interest only. Coverage is not activated, and no charge is made."
          onClose={() => setAdded(undefined)}
        />
      </Modal>
    </>
  );
}
