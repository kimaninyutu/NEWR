import type { MemberCategory } from "./team-fake-data";

export type OnboardingStatus =
  | "Draft"
  | "In Progress"
  | "Yet to Start"
  | "Pending Review"
  | "Onboarded";

export interface OnboardingHire {
  id: string;
  name: string;
  category: MemberCategory;
  employmentType: string;
  countryCode: string;
  country: string;
  city: string;
  startDate: string;
  status: OnboardingStatus;
  requiredAction: string;
  actionable: boolean;
  currentStep: number;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  manager: string;
  employeeId: string;
  workType: string;
  endDate: string;
  workingHours: string;
  workDays: string;
  dailyStartTime: string;
  dailyEndTime: string;
  documentationProgress: string;
  contractFile: {
    name: string;
    type: string;
    size: string;
  };
}

const buildHire = (base: {
  id: string;
  name: string;
  category: MemberCategory;
  employmentType: string;
  countryCode: string;
  country: string;
  startDate: string;
  status: OnboardingStatus;
  requiredAction: string;
  actionable: boolean;
  currentStep: number;
}): OnboardingHire => ({
  ...base,
  city: "Alberta",
  email: `${base.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
  phone: "+234710203040",
  jobTitle: "Product Designer",
  department: "Design",
  manager: "John Smith",
  employeeId: "DMH-112",
  workType: "Physical",
  endDate: "30th August 2026",
  workingHours: "40 hours per week",
  workDays: "Monday - Friday",
  dailyStartTime: "09:00 AM",
  dailyEndTime: "05:00 PM",
  documentationProgress: "3/5",
  contractFile: {
    name: "Dunder Mifflin Contract Agreement",
    type: "PDF",
    size: "5MB",
  },
});

export const FAKE_ONBOARDING_HIRES: OnboardingHire[] = [
  buildHire({
    id: "john-smith",
    name: "John Smith",
    category: "direct_employee",
    employmentType: "Direct Employee",
    countryCode: "US",
    country: "United States",
    startDate: "20/04/2026",
    status: "Draft",
    requiredAction: "Finish and Invite",
    actionable: true,
    currentStep: 1,
  }),
  buildHire({
    id: "jane-doe",
    name: "Jane Doe",
    category: "contractor",
    employmentType: "Contractor",
    countryCode: "CA",
    country: "Canada",
    startDate: "25/04/2026",
    status: "In Progress",
    requiredAction: "No action required",
    actionable: false,
    currentStep: 2,
  }),
  buildHire({
    id: "robert-jones",
    name: "Robert Jones",
    category: "global_employee",
    employmentType: "Global Employee",
    countryCode: "MX",
    country: "Mexico",
    startDate: "01/05/2026",
    status: "Yet to Start",
    requiredAction: "Send reminder",
    actionable: true,
    currentStep: 2,
  }),
  buildHire({
    id: "mary-brown",
    name: "Mary Brown",
    category: "contractor",
    employmentType: "Contractor",
    countryCode: "FR",
    country: "France",
    startDate: "15/05/2026",
    status: "Onboarded",
    requiredAction: "Activate Contract",
    actionable: true,
    currentStep: 5,
  }),
  buildHire({
    id: "michael-davis",
    name: "Michael Davis",
    category: "direct_employee",
    employmentType: "Direct Employee",
    countryCode: "DE",
    country: "Germany",
    startDate: "31/05/2026",
    status: "Pending Review",
    requiredAction: "No action required",
    actionable: false,
    currentStep: 3,
  }),
];
