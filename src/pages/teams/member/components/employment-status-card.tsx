import { Country } from "country-state-city";
import type { TeamMember } from "@/data/team-fake-data";

export const EmploymentStatusCard = ({ member }: { member: TeamMember }) => (
  <div className="bg-white border border-[#EBEBEF] rounded p-6 space-y-5 h-fit">
    <div>
      <p className="text-xs text-[#8B83A4] mb-2">Employment Status</p>
      <span className="flex items-center gap-2 text-sm font-medium text-[#1D1A27]">
        <span className="w-2 h-2 rounded-full bg-[#0DB200]" />
        {member.status}
      </span>
    </div>

    <div>
      <p className="text-xs text-[#8B83A4] mb-1">Country</p>
      <p className="flex items-center gap-1.5 text-sm font-medium text-[#1D1A27]">
        <span>{Country.getCountryByCode(member.countryCode)?.flag}</span>
        {member.country}
      </p>
    </div>

    <div>
      <p className="text-xs text-[#8B83A4] mb-1">Start Date</p>
      <p className="text-sm font-medium text-[#1D1A27]">{member.startDate}</p>
    </div>

    <div>
      <p className="text-xs text-[#8B83A4] mb-1">Contract</p>
      <p className="text-sm font-medium text-[#1D1A27]">
        {member.contractLabel}
      </p>
    </div>

    <button
      type="button"
      onClick={() => console.log("Deactivate profile", member.id)}
      className="w-full py-2.5 rounded font-semibold text-white bg-[#F04C4C] hover:bg-[#d63d3d] transition-colors text-sm cursor-pointer"
    >
      Deactivate Profile
    </button>
  </div>
);
