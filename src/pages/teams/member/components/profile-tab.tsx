import { Country, State } from "country-state-city";
import { format, parseISO } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { DetailCard, DetailField, DetailGrid } from "./detail-card";

const countryName = (code?: string | null) =>
  code ? (Country.getCountryByCode(code)?.name ?? code) : undefined;

const stateName = (state?: string | null, country?: string | null) =>
  state && country
    ? (State.getStateByCodeAndCountry(state, country)?.name ?? state)
    : (state ?? undefined);

const formatBirthDate = (value?: string | null) =>
  value ? format(parseISO(value), "do MMMM, yyyy") : undefined;

// Address, emergency contact and bank details are only known once the worker
// has submitted onboarding; before that the hire's own fields are all we have.
// None of these are editable by the business, so the cards have no edit button.
export const ProfileTab = ({ hire }: { hire: Hire }) => {
  const onboarding = hire.onboarding;
  const address = onboarding?.address;
  const addressCountry = address?.country ?? hire.country;
  const contact = onboarding?.emergency_contact;
  const bank = onboarding?.bank;
  const isCanadian = addressCountry === "CA" || hire.country === "CA";

  return (
    <div className="rounded border border-[#EBEBEF] bg-white">
      <DetailCard divided title="Personal Information">
        <DetailGrid>
          <DetailField
            label="Full Name"
            value={onboarding?.full_name ?? hire.full_name}
          />
          <DetailField label="Email Address" value={hire.email} />
          <DetailField
            label="Date of Birth"
            value={formatBirthDate(onboarding?.date_of_birth)}
          />
          <DetailField label="Phone" value={onboarding?.phone ?? hire.phone} />
          <DetailField
            label="Nationality"
            value={countryName(onboarding?.nationality ?? hire.nationality)}
          />
        </DetailGrid>
      </DetailCard>

      <DetailCard divided title="Address Information">
        <DetailGrid>
          <DetailField label="Street" value={address?.street_address} />
          <DetailField label="City" value={address?.city ?? hire.city} />
          <DetailField
            label="State/Province"
            value={stateName(
              address?.state_province ?? hire.state_province,
              addressCountry,
            )}
          />
          <DetailField label="Postal Code" value={address?.postal_code} />
          <DetailField
            label="Country of Residence"
            value={countryName(addressCountry)}
          />
        </DetailGrid>
      </DetailCard>

      <DetailCard divided title="Emergency Contact">
        <DetailGrid>
          <DetailField label="First Name" value={contact?.first_name} />
          <DetailField label="Last name" value={contact?.last_name} />
          <DetailField label="Relationship" value={contact?.relationship} />
          <DetailField label="Phone number" value={contact?.phone} />
          <DetailField label="Email address" value={contact?.email} />
        </DetailGrid>
      </DetailCard>

      <DetailCard title="Banking Details">
        <DetailGrid>
          <DetailField label="Bank Name" value={bank?.bank_name} />
          {isCanadian ? (
            <DetailField
              label="Institution Number"
              value={bank?.institution_number}
            />
          ) : (
            <DetailField label="Routing Number" value={bank?.routing_number} />
          )}
          <DetailField label="Account Name" value={bank?.account_name} />
          {isCanadian && (
            <>
              <DetailField
                label="Transit Number (Direct Transfer)"
                value={bank?.transit_number}
              />
              <DetailField
                label="Transit Number (Wire Transfer)"
                value={bank?.wire_transit_number}
              />
            </>
          )}
          <DetailField
            label="Account Number"
            value={
              bank?.account_number_last4
                ? `•••• ${bank.account_number_last4}`
                : undefined
            }
          />
        </DetailGrid>
      </DetailCard>
    </div>
  );
};
