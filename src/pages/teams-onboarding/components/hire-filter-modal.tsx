import { useState } from "react";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import type { MetadataOption } from "@/utils/lib/types/hiring.types";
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
  employmentTypeOptions: MetadataOption[];
  workTypeOptions: MetadataOption[];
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
    className={`px-4 py-[7px] rounded-full text-sm font-medium transition-colors ${
      active
        ? "bg-[#3C329D] text-white"
        : "bg-[#EEEEF4] text-[#514A68] hover:bg-[#E4E4EE]"
    }`}>
    {label}
  </button>
);

export const HireFilterModal = ({
  isOpen,
  onClose,
  onApply,
  values,
  employmentTypeOptions,
  workTypeOptions,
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
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[480px]">
      <div className="p-8">
        <div className="flex items-center justify-between mb-7">
          <h2 className="text-xl font-semibold text-[#1D1A27]">Filter</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:opacity-70 transition-opacity">
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold text-[#1D1A27] mb-3">Status</p>
            <div className="flex flex-wrap gap-2.5">
              {STATUS_OPTIONS.map((opt) => (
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
              {ONBOARDING_OPTIONS.map((opt) => (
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

          {employmentTypeOptions.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-[#1D1A27] mb-3">
                Employment type
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Pill
                  label="All"
                  active={draft.employmentType === "all"}
                  onClick={() =>
                    setDraft((d) => ({ ...d, employmentType: "all" }))
                  }
                />
                {employmentTypeOptions.map((opt) => (
                  <Pill
                    key={opt.key}
                    label={opt.label}
                    active={draft.employmentType === opt.key}
                    onClick={() =>
                      setDraft((d) => ({ ...d, employmentType: opt.key }))
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {workTypeOptions.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-[#1D1A27] mb-3">
                Work type
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Pill
                  label="All"
                  active={draft.workType === "all"}
                  onClick={() => setDraft((d) => ({ ...d, workType: "all" }))}
                />
                {workTypeOptions.map((opt) => (
                  <Pill
                    key={opt.key}
                    label={opt.label}
                    active={draft.workType === opt.key}
                    onClick={() =>
                      setDraft((d) => ({ ...d, workType: opt.key }))
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 mt-8">
          <button
            type="button"
            onClick={() => setDraft(EMPTY_HIRE_FILTERS)}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-[#514A68] bg-[#EEEEF4] hover:bg-[#E4E4EE] transition-colors">
            Clear Filter
          </button>
          <Button size="SMALL" className="rounded-lg" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </Modal>
  );
};
