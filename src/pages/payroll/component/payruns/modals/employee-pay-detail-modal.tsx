import { useState } from "react";
import Button from "@/components/shared/form/button";
import SuccessModal from "@/components/shared/success-modal";
import FormatCurrency from "@/components/shared/format-currency";
import { useModal } from "@/utils/hooks/useModal";
import {
  employeePayBreakdown,
  paySectionMeta,
  type Employee,
  type EmployeePayBreakdown,
  type PaySectionKey,
} from "../data";
import { EmployeeAvatar } from "../components/employee-avatar";
import { PayDetailSection } from "./pay-detail-section";
import { AddLineItemForm, type NewLineItem } from "./add-line-item-form";

interface EmployeePayDetailModalProps {
  employee: Employee;
}

type AddableSection = Exclude<PaySectionKey, "tax">;

const nouns: Record<AddableSection, string> = {
  earnings: "earning",
  benefits: "benefit",
  deductions: "deduction",
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export const EmployeePayDetailModal = ({
  employee,
}: EmployeePayDetailModalProps) => {
  const { closeModal } = useModal();
  const [breakdown, setBreakdown] =
    useState<EmployeePayBreakdown>(employeePayBreakdown);
  const [view, setView] = useState<"detail" | "add" | "success">("detail");
  const [activeSection, setActiveSection] =
    useState<AddableSection>("earnings");
  const [lastAdded, setLastAdded] = useState("");

  const openAdd = (section: AddableSection) => {
    setActiveSection(section);
    setView("add");
  };

  const addLineItem = (item: NewLineItem) => {
    setBreakdown((current) => ({
      ...current,
      [activeSection]: [
        ...current[activeSection],
        {
          id: `${activeSection}-${Date.now()}`,
          label: item.label,
          amount: item.amount,
          currency: employee.currency,
        },
      ],
    }));
    setLastAdded(item.label);
    setView("success");
  };

  if (view === "add") {
    const noun = nouns[activeSection];
    return (
      <AddLineItemForm
        title={`Add ${capitalize(noun)}`}
        actionLabel={`Add ${capitalize(noun)}`}
        toggle={{
          label: "One Time Payment",
          helperText: `Apply this ${noun} only to the upcoming pay run schedule`,
        }}
        onCancel={() => setView("detail")}
        onSubmit={addLineItem}
      />
    );
  }

  if (view === "success") {
    const noun = nouns[activeSection];
    return (
      <div className="w-[calc(100vw-32px)] max-w-[360px] rounded-sm bg-white p-2 shadow-xl">
        <SuccessModal
          isOpen
          title={`${capitalize(noun)} Added`}
          message={`You have successfully added ${lastAdded.toLowerCase()} ${noun}s to employee's payment`}
          onClose={() => setView("detail")}
        />
      </div>
    );
  }

  return (
    <section className="flex max-h-[85vh] min-w-[513px] flex-col rounded-sm bg-white shadow-xl">
      <header className="flex items-center gap-2 px-5 pt-5">
        <EmployeeAvatar name={employee.name} />
        <p className="h6 text-[#1D1A27]">{employee.name}</p>
      </header>

      <div className="mx-5 mt-4 flex items-center gap-2 rounded bg-[#F7F8FF] px-4 py-3 body-sm-semibold">
        <span className="text-[#363146]">Net Pay</span>
        <FormatCurrency
          amount={Number(employee.netPay)}
          code={employee.currency}
          className="text-[#3C329D]"
        />
      </div>

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto px-5">
        {paySectionMeta.map((section) => (
          <PayDetailSection
            key={section.key}
            title={section.title}
            addLabel={section.addLabel}
            items={breakdown[section.key]}
            onAdd={
              section.key === "tax"
                ? undefined
                : () => openAdd(section.key as AddableSection)
            }
          />
        ))}
      </div>

      <footer className="flex justify-between gap-3 px-5 py-5">
        <Button size="SMALL" color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL" onClick={closeModal}>Save and continue</Button>
      </footer>
    </section>
  );
};
