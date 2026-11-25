import { getHireInitials } from "../common/hire-display";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDetails } from "../hooks/use-hire-details";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { ArrowLeft } from "@/components/shared/icons";
import { humanizeKey } from "@/utils/utils";
import { CountryFlag } from "./components/country-flag";
import { useHiringMetadata } from "../hooks/hiring-form-context";
import { Country } from "country-state-city";
import { format, parseISO } from "date-fns";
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
  const metadata = useHiringMetadata();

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

  const country = hire.country
    ? Country.getCountryByCode(hire.country)
    : undefined;
  const workerLabel =
    hire.worker_type === "contractor" ? "Contractor" : "Employee";
  const statusLabel =
    metadata.statuses.find((option) => option.key === hire.status)?.label ??
    humanizeKey(hire.status);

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

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-12 gap-y-3">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEEEF4] text-base font-medium text-[#1D1A27]">
              {getHireInitials(hire.full_name)}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-[#1D1A27]">
                {hire.full_name}
              </h1>
              {hire.job_title && (
                <p className="mt-0.5 text-sm text-[#363146]">
                  {hire.job_title}
                </p>
              )}
            </div>
            <div className="flex flex-col items-start gap-1.5">
              {country && (
                <span className="flex items-center gap-1.5 text-xs text-[#363146]">
                  <CountryFlag code={country.isoCode} emoji={country.flag} />
                  {country.name}
                </span>
              )}
              {hire.category && (
                <span className="rounded bg-[#EEEEF4] px-2 py-1 text-[10px] font-medium text-[#363146]">
                  {workerLabel}
                </span>
              )}
            </div>
          </div>
          <span className="flex items-center gap-2 text-sm text-[#1D1A27]">
            <span
              className={`h-3 w-3 rounded-full ${
                hire.status === "active" ? "bg-[#0DB200]" : "bg-[#DA6D1F]"
              }`}
            />
            {statusLabel}
          </span>
        </div>
        {hire.status === "active" && (
          <button
            type="button"
            onClick={() => setTerminating(true)}
            className="rounded bg-[#F04C4C] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d63d3d] cursor-pointer"
          >
            Deactivate Profile
          </button>
        )}
      </div>

      {hire.status === "terminated" && (
        <div className="mb-6 rounded border border-[#EBEBEF] bg-white p-4 body-sm text-[#514A68]">
          Last working day:{" "}
          {hire.last_working_day
            ? format(parseISO(hire.last_working_day), "dd/MM/yyyy")
            : "Not specified"}
          {hire.termination_reason && <> · {hire.termination_reason}</>}
        </div>
      )}

      {/* The grey rule is an inset shadow, not a border: with overflow-x-auto
          a tab border pulled over the container border gets clipped away. */}
      <div
        role="tablist"
        className="mb-8 flex items-end overflow-x-auto shadow-[inset_0_-2px_0_#E4E4EC]"
      >
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`min-w-[140px] flex-1 pb-3 text-center text-base border-b-[3px] whitespace-nowrap transition-colors cursor-pointer ${
              tab === t
                ? "font-semibold text-[#1D1A27] border-[#3C329D]"
                : "font-medium text-[#8B83A4] border-transparent hover:text-[#514A68]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {renderTab()}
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
