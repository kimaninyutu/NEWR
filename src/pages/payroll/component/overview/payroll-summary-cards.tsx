import type { ReactNode } from "react";
import { MinusIcon, PeopleIcon, WalletIcon } from "./icons";

interface SummaryCardData {
  label: string;
  value: string;
  detail: string;
  change: string;
  icon: ReactNode;
}

const summaryCards: SummaryCardData[] = [
  {
    label: "Current Period",
    value: "March 2026",
    detail: "Latest payroll run",
    change: "+1.24% vs last month",
    icon: <WalletIcon />,
  },
  {
    label: "Active Workforce",
    value: "87",
    detail: "10 Contractors",
    change: "+2 this month",
    icon: <PeopleIcon />,
  },
  {
    label: "Total Deduction",
    value: "$50,000",
    detail: "Tax • Pension • NHF",
    change: "+14.8% vs last month",
    icon: <MinusIcon />,
  },
  {
    label: "Total Net Pay",
    value: "$50,000.00",
    detail: "Amount to disburse",
    change: "+14.8% vs last month",
    icon: <WalletIcon />,
  },
];

export const PayrollSummaryCards = () => (
  <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    {summaryCards.map(({ label, value, detail, change, icon }) => (
      <article
        key={label}
        className="min-h-[120px] border border-[#EEEEF4] bg-white px-4 py-3 space-y-3">
        <div className="flex items-center gap-1.5 body text-[#363146]">
          {icon}
          {label}
        </div>
        <p className="mt-2 h5 text-[#3C329D]">{value}</p>
        <div className="flex items-start gap-1 justify-between flex-col">
          <p className="mt-1 body font-normal text-[#514A68]">{detail}</p>
          <p className=" body-xs text-[#078900]">{change}</p>
        </div>
      </article>
    ))}
  </section>
);
