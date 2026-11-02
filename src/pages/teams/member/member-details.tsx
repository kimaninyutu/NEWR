import { getHireInitials } from "../common/hire-display";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDetails } from "../hooks/use-hire-details";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ArrowLeft } from "@/components/shared/icons";
import { humanizeKey } from "@/utils/utils";
import { EmploymentStatusCard } from "./components/employment-status-card";
import { ProfileTab } from "./components/profile-tab";
import { JobDetailsTab } from "./components/job-details-tab";
import { PayslipsTab } from "./components/payslips-tab";
import { TimeOffTab } from "./components/time-off-tab";
import { DocumentsTab } from "./components/documents-tab";
import HiringFormProvider from "../common/hiring-form-provider";
import TerminateHireDialog from "./components/terminate-hire-dialog";

const TABS = [
  "Profile",
  "Job Details",
  "Payslips",
  "Time Off",
  "Documents",
] as const;
type Tab = (typeof TABS)[number];

const MemberDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("Profile");
  const [terminating, setTerminating] = useState(false);

  const { hire, loading, error, refetch, replaceHire, businessId } =
    useHireDetails(id);

  useDocumentTitle(`Rolla Business - Team`);

  if (loading) {
    return (
      <div className="w-full space-y-3 mt-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-12 rounded bg-[#EEEEF4] animate-pulse" />
        ))}
      </div>
    );
  }

  if (!hire) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p
          role={error ? "alert" : undefined}
          className="text-[#514A68] font-medium"
        >
          {error ?? "Team member not found"}
        </p>
        {error && (
          <button
            type="button"
            className="mt-3 text-[#3C329D]"
            onClick={refetch}
          >
            Try again
          </button>
        )}
        <button
          onClick={() => navigate(teamRoutes.list)}
          className="text-[#3C329D] text-sm mt-2 cursor-pointer"
        >
          Back to Teams
        </button>
      </div>
    );
  }

  const hasSidebar = tab === "Profile" || tab === "Job Details";

  const renderTab = () => {
    switch (tab) {
      case "Profile":
        return <ProfileTab hire={hire} />;
      case "Job Details":
        return <JobDetailsTab hire={hire} onUpdate={replaceHire} />;
      case "Payslips":
        return <PayslipsTab />;
      case "Time Off":
        return <TimeOffTab hire={hire} />;
      case "Documents":
        return <DocumentsTab hire={hire} onUpdate={replaceHire} />;
    }
  };

  return (
    <div className="w-full">
      <button
        onClick={() => navigate(teamRoutes.list)}
        className="flex items-center gap-2 text-sm font-medium text-[#363146] mb-6 cursor-pointer"
      >
        <ArrowLeft /> Back
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 shrink-0 rounded-full bg-[#EEEEF4] flex items-center justify-center text-sm font-semibold text-[#3C329D]">
          {getHireInitials(hire.full_name)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-[#1D1A27]">
              {hire.full_name}
            </h1>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-[#8B83A4]">{hire.job_title}</p>
            <span className="text-[10px] font-medium text-[#514A68] bg-[#EEEEF4] px-2 py-0.5 rounded">
              {humanizeKey(hire.category)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 border-b border-[#EEEEF4] mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`w-[281px] pb-3 body-md text-center font-semibold border-b-2 -mb-px whitespace-nowrap transition-colors cursor-pointer ${
              tab === t
                ? "text-[#3C329D] border-[#3C329D]"
                : "text-[#8B83A4] border-transparent"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div
        className={
          hasSidebar
            ? "grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start"
            : ""
        }
      >
        <div>{renderTab()}</div>
        {hasSidebar && (
          <EmploymentStatusCard
            hire={hire}
            onDeactivate={() => setTerminating(true)}
          />
        )}
      </div>
      {terminating && hire.status === "active" && (
        <TerminateHireDialog
          hire={hire}
          businessId={businessId}
          onClose={() => setTerminating(false)}
          onComplete={(updated) => {
            replaceHire(updated);
            setTerminating(false);
          }}
        />
      )}
    </div>
  );
};

export default function MemberDetailsPage() {
  return (
    <HiringFormProvider loadingVariant="skeleton">
      <MemberDetails />
    </HiringFormProvider>
  );
}
