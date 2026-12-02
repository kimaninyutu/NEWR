export type PayrollTab = "overview" | "payrun" | "payments" | "reports";

interface PayrollTabsProps {
  activeTab: PayrollTab;
  onChange: (tab: PayrollTab) => void;
}

const tabs: { id: PayrollTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "payrun", label: "Pay Runs" },
  { id: "payments", label: "Payments" },
  { id: "reports", label: "Reports" },
];

export const PayrollTabs = ({ activeTab, onChange }: PayrollTabsProps) => (
  <nav aria-label="Payroll sections" className="flex border-b border-[#DFDFEA]">
    {tabs.map(({ id, label }) => (
      <button
        key={id}
        type="button"
        aria-current={activeTab === id ? "page" : undefined}
        onClick={() => onChange(id)}
        className={`flex-1 border-b-2 px-4 py-3 body-xs-semibold transition-colors ${activeTab === id ? "border-[#3C329D] text-[#1D1A27]" : "border-transparent text-[#514A68] hover:text-[#1D1A27]"}`}
      >
        {label}
      </button>
    ))}
  </nav>
);
