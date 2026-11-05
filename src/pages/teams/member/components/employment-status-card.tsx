import { Country } from "country-state-city";
import { format, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { humanizeKey } from "@/utils/utils";
import { useHiringMetadata } from "../../hooks/hiring-form-context";

export const EmploymentStatusCard = ({
  hire,
  onDeactivate,
}: {
  hire: Hire;
  onDeactivate: () => void;
}) => {
  const metadata = useHiringMetadata();
  return (
    <div className="bg-white border border-[#EBEBEF] rounded p-6 space-y-5 h-fit">
      <div>
        <p className="text-xs text-[#8B83A4] mb-2">Employment Status</p>
        <span className="flex items-center gap-2 text-sm font-medium text-[#1D1A27]">
          <span
            className={`w-2 h-2 rounded-full ${
              hire.status === "active" ? "bg-[#0DB200]" : "bg-[#DA6D1F]"
            }`}
          />
          {metadata.statuses.find((option) => option.key === hire.status)
            ?.label ?? humanizeKey(hire.status)}
        </span>
      </div>

      <div>
        <p className="text-xs text-[#8B83A4] mb-1">Country</p>
        <p className="flex items-center gap-1.5 text-sm font-medium text-[#1D1A27]">
          {/* <span>{Country.getCountryByCode(hire.country ?? "")?.flag}</span> */}
          {Country.getCountryByCode(hire.country ?? "")?.name}
        </p>
      </div>

      <div>
        <p className="text-xs text-[#8B83A4] mb-1">Start Date</p>
        <p className="text-sm font-medium text-[#1D1A27]">
          {hire.start_date
            ? format(parseISO(hire.start_date), "dd/MM/yyyy")
            : "—"}
        </p>
      </div>

      <div>
        <p className="text-xs text-[#8B83A4] mb-1">Contract</p>
        <p className="text-sm font-medium text-[#1D1A27]">
          {humanizeKey(hire.category)}
        </p>
      </div>

      {hire.status === "terminated" && (
        <div className="space-y-2 body-sm">
          <p>
            Last working day:{" "}
            {hire.last_working_day
              ? format(parseISO(hire.last_working_day), "dd/MM/yyyy")
              : "Not specified"}
          </p>
          {hire.termination_reason && <p>{hire.termination_reason}</p>}
        </div>
      )}
      {hire.status === "active" && (
        <button
          type="button"
          onClick={onDeactivate}
          className="w-full py-2.5 rounded font-semibold text-white bg-[#F04C4C] hover:bg-[#d63d3d] transition-colors text-sm cursor-pointer"
        >
          Deactivate Profile
        </button>
      )}
    </div>
  );
};
