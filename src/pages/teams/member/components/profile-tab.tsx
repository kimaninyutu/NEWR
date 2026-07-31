import type { TeamMember } from "@/data/team-fake-data";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";

export const ProfileTab = ({ member }: { member: TeamMember }) => (
  <div className="space-y-6 bg-white border border-[#EBEBEF] rounded">
    <DetailCard
      className="bg-transparent border-none"
      title="Personal Information"
      onEdit={() => console.log("Edit personal information")}>
      <DetailGrid>
        <DetailField label="Full Name" value={member.name} />
        <DetailField label="Email Address" value={member.email} />
        <DetailField label="Date of Birth" value={member.dateOfBirth} />
        <DetailField label="Phone" value={member.phone} />
        <DetailField label="Nationality" value={member.nationality} />
        <DetailField label="Added by" value={member.addedBy} />
      </DetailGrid>
    </DetailCard>

    <DetailCard
      className="bg-transparent border-none"
      title="Address Information"
      onEdit={() => console.log("Edit address information")}>
      <DetailGrid>
        <DetailField label="Street" value={member.address.street} />
        <DetailField label="City" value={member.address.city} />
        <DetailField label="State/Province" value={member.address.state} />
        <DetailField label="Postal Code" value={member.address.postalCode} />
        <DetailField
          label="Country of Residence"
          value={member.address.countryOfResidence}
        />
      </DetailGrid>
    </DetailCard>

    <DetailCard
      className="bg-transparent border-none"
      title="Banking Details"
      onEdit={() => console.log("Edit banking details")}>
      <DetailGrid>
        <DetailField label="Bank Name" value={member.banking.bankName} />
        <DetailField
          label="Institution Number"
          value={member.banking.institutionNumber}
        />
        <DetailField label="Account Name" value={member.banking.accountName} />
        <DetailField
          label="Transit Number (Direct Transfer)"
          value={member.banking.transitDirect}
        />
        <DetailField
          label="Transit Number (Wire Transfer)"
          value={member.banking.transitWire}
        />
      </DetailGrid>
    </DetailCard>
  </div>
);
