import { Country } from "country-state-city";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";

export const ProfileTab = ({ hire }: { hire: Hire }) => (
  <div className="space-y-6 bg-white border border-[#EBEBEF] rounded">
    <DetailCard
      className="bg-transparent border-none"
      title="Personal Information"
      onEdit={() => console.log("Edit personal information")}>
      <DetailGrid>
        <DetailField label="Full Name" value={hire.full_name} />
        <DetailField label="Email Address" value={hire.email} />
        <DetailField label="Phone" value={hire.phone} />
      </DetailGrid>
    </DetailCard>

    <DetailCard
      className="bg-transparent border-none"
      title="Address Information"
      onEdit={() => console.log("Edit address information")}>
      <DetailGrid>
        <DetailField label="City" value={hire.city} />
        <DetailField label="State/Province" value={hire.state_province} />
        <DetailField
          label="Country of Residence"
          value={Country.getCountryByCode(hire.country ?? "")?.name}
        />
      </DetailGrid>
    </DetailCard>
  </div>
);
