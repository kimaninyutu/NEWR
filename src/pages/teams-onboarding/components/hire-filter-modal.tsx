import { useState } from "react";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import {
  STATUS_OPTIONS,
  ONBOARDING_OPTIONS,
  EMPTY_HIRE_FILTERS,
  type HireFilterValues,
} from "./hire-filter.constants";

interface HireFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (values: HireFilterValues) => void;
  values: HireFilterValues;
  statusOptions?: typeof STATUS_OPTIONS;
  onboardingOptions?: typeof ONBOARDING_OPTIONS;
  requiredActionOptions?: {
    label: string;
    value: HireFilterValues["requiredAction"];
  }[];
}

const Pill = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-4 py-[7px] rounded text-sm font-medium transition-colors ${
      active
        ? "bg-[#3C329D] text-white"
        : "bg-[#EEEEF4] text-[#475569] hover:bg-[#E4E4EE]"
    }`}
  >
    {label}
  </button>
);

export const HireFilterModal = ({
  isOpen,
  onClose,
  onApply,
  values,
  statusOptions = STATUS_OPTIONS,
  onboardingOptions = ONBOARDING_OPTIONS,
  requiredActionOptions,
}: HireFilterModalProps) => {
  const [draft, setDraft] = useState(values);
  const [wasOpen, setWasOpen] = useState(isOpen);

  // Reset the draft to the applied values whenever the modal transitions
  // from closed to open, without deferring to an effect (React's
  // "adjust state during render" pattern for prop-driven resets).
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setDraft(values);
  }

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-[480px] h-fit max-h-[calc(90dvh-1rem)] overflow-y-auto!"
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-[#1D1A27]">Filter</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:opacity-70 transition-opacity"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-[#1D1A27] mb-3">Status</p>
            <div className="flex flex-wrap gap-2.5">
              {statusOptions.map((opt) => (
                <Pill
                  key={opt.value}
                  label={opt.label}
                  active={draft.status === opt.value}
                  onClick={() => setDraft((d) => ({ ...d, status: opt.value }))}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#1D1A27] mb-3">
              Onboarding
            </p>
            <div className="flex flex-wrap gap-2.5">
              {onboardingOptions.map((opt) => (
                <Pill
                  key={opt.value}
                  label={opt.label}
                  active={draft.onboarding === opt.value}
                  onClick={() =>
                    setDraft((d) => ({ ...d, onboarding: opt.value }))
                  }
                />
              ))}
            </div>
          </div>
        </div>

        {requiredActionOptions && (
          <div className="mt-5">
            <p className="mb-3 text-sm font-semibold">Required Action</p>
            <div className="flex flex-wrap gap-2.5">
              {requiredActionOptions.map((option) => (
                <Pill
                  key={option.value}
                  label={option.label}
                  active={draft.requiredAction === option.value}
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      requiredAction: option.value,
                    }))
                  }
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 mt-6">
          <Button
            className="flex-1"
            onClick={() => setDraft(EMPTY_HIRE_FILTERS)}
            color="WHITE"
          >
            Clear Filter
          </Button>
          <Button className="flex-1" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </Modal>
  );
};
