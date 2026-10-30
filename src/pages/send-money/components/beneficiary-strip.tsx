import type { Beneficiary } from "@/utils/lib/types/payout.types";
import { getBeneficiaryDisplayName } from "@/utils/lib/beneficiary-display";

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

interface BeneficiaryStripProps {
  beneficiaries: Beneficiary[];
  onSelect: (beneficiary: Beneficiary) => void;
}

const BeneficiaryStrip = ({
  beneficiaries,
  onSelect,
}: BeneficiaryStripProps) => {
  const [showAll, setShowAll] = useState(false);
  const visibleBeneficiaries = showAll ? beneficiaries : beneficiaries.slice(0, 6);
  return (
    <div className="mt-4 block pt-5">
      <div className="body-sm font-semibold text-(--color-text-body)">
        Beneficiaries
      </div>

      {beneficiaries.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center py-8">
          <img
            src="/assets/noBeneficiary.svg"
            alt="No beneficiaries"
            className="w-16 h-16 mb-2"
          />
          <span className="body-xs text-(--color-text-caption) text-center">
            No beneficiaries yet
          </span>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-4 overflow-x-auto">
          {visibleBeneficiaries.map((b) => {
            const label = getBeneficiaryDisplayName(b) || "Unknown";
            return (
              <button
                key={b.beneficiary_id}
                type="button"
                onClick={() => onSelect(b)}
                className="flex flex-col items-center w-[72px] shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
                <div className="w-12 h-12 rounded-full bg-(--color-surface-page) font-medium text-(--color-text-body) text-[20px] leading-12 overflow-hidden flex items-center justify-center">
                  {initials(label)}
                </div>
                <span className="body-xs mt-1 text-center font-light text-(--color-text-body) truncate w-full px-1">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {beneficiaries.length > 6 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((previous) => !previous)}
          className="mx-auto mt-4 block cursor-pointer body-xs font-semibold text-(--color-focus)">
          {showAll ? "Show less" : "View all"}
        </button>
      )}
    </div>
  );
};

export default BeneficiaryStrip;
import { useState } from "react";
