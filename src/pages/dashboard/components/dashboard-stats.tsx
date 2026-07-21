/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import CardWrapper, {
  type StatCardConfig,
} from "@/components/common/card-wrapper";
import { USDIcon, UserIcon } from "@/components/shared/icons";

const cards: StatCardConfig[] = [
  {
    title: "Total Balance",
    value: "$2,356M",
    subtitle: "Across all accounts",
    icon: <USDIcon />,
    bottomText: "+12.4% vs last month",
    bottomTextType: "positive",
  },
  {
    title: "Monthly Revenue",
    value: "$23,000.00",
    subtitle: "March 2026",
    icon: <USDIcon />,
    bottomText: "+8.7% vs last month",
    bottomTextType: "positive",
  },
  {
    title: "Outstanding Invoice",
    value: "$150,000.00",
    subtitle: "7 invoices · 2 overdue",
    icon: <USDIcon />,
    bottomText: "-3.2% vs last month",
    bottomTextType: "negative",
  },
  {
    title: "Next Payroll Run",
    value: "5 Days",
    subtitle: "$112.4K · 7 employees",
    icon: <UserIcon />,
    bottomTextType: "neutral",
  },
];

const DashboardStats = () => {
  const [loading, _] = useState<boolean>(false);
  return (
    <div>
      <CardWrapper cards={cards} loading={loading} gridCols="grid-cols-1" />
    </div>
  );
};

export default DashboardStats;
