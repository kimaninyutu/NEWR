import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import SuccessModal from "@/components/shared/success-modal";
import FormatCurrency from "@/components/shared/format-currency";
import { useModal } from "@/utils/hooks/useModal";
import type {
  CreateAdjustmentRequest,
  PayrollRun,
  PayrollRunItem,
} from "@/utils/lib/types/payroll.types";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { paySections } from "../data";
import { runItemName, toPayLines } from "../schedule-view";
import { EmployeeAvatar } from "../components/employee-avatar";
import { PayDetailSection } from "./pay-detail-section";
import { AddLineItemForm, type NewLineItem } from "./add-line-item-form";

interface EmployeePayDetailModalProps {
  scheduleId: string;
  runId: string;
  /** The hire the adjustments are for. */
  hireId: string;
  /** The employee's item as the page last read it; shown until the modal's own read lands. */
  item: PayrollRunItem;
  /** Called after every saved change so the page re-reads the run's totals. */
  onChanged: () => void;
}

type Section = (typeof paySections)[number];

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

/**
 * "Add Adjustments" on an Edit Pay Run row: the employee's lines on the open
 * run, grouped by kind. Each add or remove is saved at once as a payroll
 * adjustment; the run is then re-read because the API recomputes it.
 */
export const EmployeePayDetailModal = ({
  scheduleId,
  runId,
  hireId,
  item: initialItem,
  onChanged,
}: EmployeePayDetailModalProps) => {
  const { closeModal } = useModal();
  const payroll = usePayrollApi();
  const runRead = usePayrollRead<{ run: PayrollRun }>(
    `runs/${encodeURIComponent(runId)}`,
  );
  const removing = useGuardedMutation();
  const [item, setItem] = useState(initialItem);
  const [view, setView] = useState<"detail" | "add" | "success">("detail");
  const [activeSection, setActiveSection] = useState<Section>(paySections[0]);
  const [lastAdded, setLastAdded] = useState("");

  const fresh = runRead.data?.run.items.find(
    ({ item_id }) => item_id === initialItem.item_id,
  );
  if (fresh && fresh !== item) setItem(fresh);

  const saved = () => {
    runRead.reload();
    onChanged();
  };

  const openAdd = (section: Section) => {
    setActiveSection(section);
    setView("add");
  };

  const addLineItem = async (line: NewLineItem) => {
    const body: CreateAdjustmentRequest = {
      schedule_id: scheduleId,
      hire_id: hireId,
      kind: activeSection.kind,
      name: line.label,
      amount: line.amount,
      one_time: line.oneTime,
    };
    await payroll.post("adjustments", body);
    saved();
    setLastAdded(line.label);
    setView("success");
  };

  const removeAdjustment = (adjustmentId: string) =>
    removing.run(
      () => payroll.remove(`adjustments/${encodeURIComponent(adjustmentId)}`),
      saved,
    );

  if (view === "add") {
    const { noun } = activeSection;
    return (
      <AddLineItemForm
        title={`Add ${capitalize(noun)}`}
        actionLabel={`Add ${capitalize(noun)}`}
        toggle={{
          label: "One Time Payment",
          helperText: `Apply this ${noun} only to the next pay run that is processed`,
          turnsOn: "oneTime",
        }}
        onCancel={() => setView("detail")}
        onSubmit={addLineItem}
      />
    );
  }

  if (view === "success") {
    const { noun, plural } = activeSection;
    return (
      <div className="w-[calc(100vw-32px)] max-w-[360px] rounded-sm bg-white p-2 shadow-xl">
        <SuccessModal
          isOpen
          title={`${capitalize(noun)} Added`}
          message={`You have successfully added ${lastAdded.toLowerCase()} ${plural} to employee's payment`}
          onClose={() => setView("detail")}
        />
      </div>
    );
  }

  const name = runItemName(item);
  const error = removing.error || runRead.error;

  return (
    <section className="flex max-h-[85vh] min-w-[513px] flex-col rounded-sm bg-white shadow-xl">
      <header className="flex items-center gap-2 px-5 pt-5">
        <EmployeeAvatar name={name} />
        <p className="h6 text-[#1D1A27]">{name}</p>
      </header>

      <div className="mx-5 mt-4 flex items-center gap-2 rounded bg-[#F7F8FF] px-4 py-3 body-sm-semibold">
        <span className="text-[#363146]">Net Pay</span>
        <FormatCurrency
          amount={Number(item.totals.net)}
          code={item.currency}
          className="text-[#3C329D]"
        />
      </div>

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto px-5">
        {paySections.map((section) => (
          <PayDetailSection
            key={section.kind}
            title={section.title}
            addLabel={section.addLabel}
            items={toPayLines(item, section.kind)}
            onAdd={() => openAdd(section)}
            onRemove={(adjustmentId) => void removeAdjustment(adjustmentId)}
            removing={removing.busy}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="mx-5 mt-4 body-sm text-(--color-text-error)">
          {error}
        </p>
      )}

      <footer className="flex justify-between gap-3 px-5 py-5">
        <Button size="SMALL" color="WHITE" className="w-full" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL" className="w-full" onClick={closeModal}>
          Save and continue
        </Button>
      </footer>
    </section>
  );
};
