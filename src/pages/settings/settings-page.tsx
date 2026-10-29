import { useState } from "react";
import { cn } from "@/utils/utils";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ChevronDownIcon } from "@/components/shared/icons";
import BusinessInfoTab from "./components/business-info-tab";
import SecurityTab from "./components/security-tab";
import TransactionLimitsTab from "./components/transaction-limits-tab";
import NotificationsTab from "./components/notifications-tab";

type TabKey = "business-info" | "security" | "transaction" | "notifications";

const TABS: { key: TabKey; label: string }[] = [
  { key: "business-info", label: "Business Info" },
  { key: "security", label: "Security" },
  { key: "transaction", label: "Transaction Limits" },
  { key: "notifications", label: "Notifications" },
];

const TAB_CONTENT: Record<TabKey, React.ReactNode> = {
  "business-info": <BusinessInfoTab />,
  security: <SecurityTab />,
  transaction: <TransactionLimitsTab />,
  notifications: <NotificationsTab />,
};

const SettingPage = () => {
  useDocumentTitle("Rolla Business - Settings");

  const [activeTab, setActiveTab] = useState<TabKey>("business-info");
  const [openSection, setOpenSection] = useState<TabKey | null>(null);

  const toggleSection = (tab: TabKey) => {
    setOpenSection((prev) => (prev === tab ? null : tab));
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="h5 font-semibold text-(--color-text-heading) mb-2">Settings</h1>
        <span className="body-md text-(--color-text-caption)">
          View business info, set notification preferences, and manage security settings.
        </span>
      </div>

      {/* Desktop Tabs */}
      <div className="hidden md:block space-y-3">
        <div className="flex justify-between items-center gap-2 border-b border-(--color-surface-disabled) mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "px-4 py-2 body-sm font-semibold border-b-2 border-transparent text-(--color-text-caption)",
                activeTab === tab.key &&
                  "border-(--color-border-button-default) text-(--color-icon-header)",
              )}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="max-w-[848px] mx-auto border border-[#EEEEF4] rounded-sm bg-white">
          {TAB_CONTENT[activeTab]}
        </div>
      </div>

      {/* Mobile Accordion */}
      <div className="block md:hidden bg-white my-4 space-y-5 border border-[#EEEEF4]">
        {TABS.map((tab) => (
          <div key={tab.key} className="border-b border-(--color-surface-disabled)">
            <button
              onClick={() => toggleSection(tab.key)}
              className="w-full flex justify-between items-center p-4 font-medium">
              <span className="px-2 py-1 body-sm font-semibold text-[#514A68]">
                {tab.label}
              </span>
              <span
                className={cn(
                  "transition-transform",
                  openSection === tab.key && "rotate-180",
                )}>
                <ChevronDownIcon />
              </span>
            </button>

            {openSection === tab.key && TAB_CONTENT[tab.key]}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SettingPage;
