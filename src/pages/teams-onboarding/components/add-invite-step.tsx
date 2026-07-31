import { Country } from "country-state-city";
import type { OnboardingHire } from "@/data/onboarding-fake-data";
import Button from "@/components/shared/form/button";

const ReviewField = ({ label, value }: { label: string; value?: string }) => (
  <div>
    <p className="text-xs text-[#8B83A4]">{label}</p>
    <p className="text-sm font-medium text-[#1D1A27] mt-1">{value || "-------"}</p>
  </div>
);

const SectionTitle = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">{title}</h3>
);

export const AddInviteStep = ({
  hire,
  onComplete,
}: {
  hire: OnboardingHire;
  onComplete: () => void;
}) => (
  <div className="space-y-6">
    <div className="bg-white border border-[#EBEBEF] rounded p-6 space-y-8">
      <div>
        <SectionTitle title="Personal Information" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Full Name" value={hire.name} />
          <ReviewField label="Email Address" value={hire.email} />
          <ReviewField label="Phone" value={hire.phone} />
          <ReviewField label="Country" value={Country.getCountryByCode(hire.countryCode)?.name} />
          <ReviewField label="City" value={hire.city} />
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

      <div>
        <SectionTitle title="Contact Details" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Job Title" value={hire.jobTitle} />
          <ReviewField label="Department" value={hire.department} />
          <ReviewField label="Manager" value={hire.manager} />
          <ReviewField label="Employment Type" value={hire.employmentType} />
          <ReviewField label="Employee ID" value={hire.employeeId} />
          <ReviewField label="Work Type" value={hire.workType} />
          <ReviewField label="Start Date" value={hire.startDate} />
          <ReviewField label="End Date" value={hire.endDate} />
          <ReviewField label="Working Hours" value={hire.workingHours} />
          <ReviewField label="Work Days" value={hire.workDays} />
          <ReviewField label="Daily Start Time" value={hire.dailyStartTime} />
          <ReviewField label="Daily End Time" value={hire.dailyEndTime} />
        </div>
      </div>

      <hr className="border-[#EEEEF4]" />

      <div>
        <SectionTitle title="Payment Details" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
          <ReviewField label="Contract Type" />
          <ReviewField label="Pay Rate" />
          <ReviewField label="Pay Frequency" />
          <ReviewField label="Payment Due" />
          <ReviewField label="First Payment Date" />
          <ReviewField label="First Payment" />
        </div>
      </div>
    </div>

    <Button onClick={onComplete} className="w-full">
      Complete and Invite
    </Button>
  </div>
);
