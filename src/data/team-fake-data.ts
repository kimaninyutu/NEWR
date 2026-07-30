export type MemberCategory = "direct_employee" | "global_employee" | "contractor";

export interface Payslip {
  id: string;
  payrollPeriod: string;
  payDate: string;
  gross: string;
  deductions: string;
  netPay: string;
  status: string;
}

export interface LeaveEntry {
  type: string;
  duration: string;
  startDate: string;
  endDate: string;
  notes: string;
  status: string;
}

export interface MemberDocument {
  name: string;
  uploadedOn: string;
  type: string;
  date: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: MemberCategory;
  employmentType: string;
  contractLabel: string;
  countryCode: string;
  country: string;
  currency: string;
  payType: string;
  status: "Active" | "Inactive";
  email: string;
  phone: string;
  dateOfBirth: string;
  nationality: string;
  addedBy: string;
  startDate: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    countryOfResidence: string;
  };
  banking: {
    bankName: string;
    institutionNumber: string;
    accountName: string;
    transitDirect: string;
    transitWire: string;
  };
  employment: {
    jobTitle: string;
    department: string;
    manager: string;
    employmentType: string;
    employeeId: string;
    workType: string;
    startDate: string;
    workingHours: string;
    workDays: string;
    dailyStartTime: string;
    dailyEndTime: string;
  };
  compensation: {
    annualSalary: string;
    payFrequency: string;
    signUpBonus: string;
    fixedAllowance: string;
    additionalAllowance: string;
    annualLeave: string;
    sickLeave: string;
    personalLeave: string;
    paternityLeave: string;
    parentalLeave: string;
    toolsAndDevices: string;
    healthcarePlan: string;
    pensionPlan: string;
  };
  payslips: Payslip[];
  timeOff: {
    daysPerYear: string;
    pendingRequests: string;
    holidays: string;
    holidaysNote: string;
    daysUpcoming: string;
    daysUpcomingNote: string;
    daysAvailable: string;
    leaveSummary: LeaveEntry[];
  };
  documents: MemberDocument[];
}

const detailTemplate = {
  dateOfBirth: "20th April, 1980",
  nationality: "Canada",
  addedBy: "Jane Doe",
  address: {
    street: "46, Stemple street",
    city: "Brut",
    state: "Alberta",
    postalCode: "1123049",
    countryOfResidence: "Canada",
  },
  banking: {
    bankName: "City Bank PLC",
    institutionNumber: "1120384667",
    accountName: "John Doe",
    transitDirect: "1102738",
    transitWire: "256467",
  },
  employment: {
    department: "Design",
    manager: "Jane Doe",
    employmentType: "Full Time",
    workType: "Physical",
    startDate: "20th April 2020",
    workingHours: "40 hours per week",
    workDays: "Monday - Friday",
    dailyStartTime: "09:00 AM",
    dailyEndTime: "05:00 PM",
  },
  compensation: {
    payFrequency: "Monthly",
    signUpBonus: "Nil",
    fixedAllowance: "Feeding Allowance",
    additionalAllowance: "Transport Allowance",
    annualLeave: "14 Days",
    sickLeave: "5 Days",
    personalLeave: "5 Days",
    paternityLeave: "30 Days",
    parentalLeave: "5 Days",
    toolsAndDevices: "MacBook M1 Pro 2021",
    healthcarePlan: "Alliance HMO",
    pensionPlan: "Leadway Premium",
  },
  payslips: [
    { id: "BX312/07", payrollPeriod: "January 2026", payDate: "31/01/2026", gross: "₦450,000", deductions: "₦50,000", netPay: "₦400,000", status: "Paid" },
    { id: "LM654/09", payrollPeriod: "February 2026", payDate: "28/02/2026", gross: "₦450,000", deductions: "₦50,000", netPay: "₦400,000", status: "Paid" },
    { id: "TR908/04", payrollPeriod: "March 2026", payDate: "31/03/2026", gross: "₦450,000", deductions: "₦50,000", netPay: "₦400,000", status: "Paid" },
    { id: "NV237/12", payrollPeriod: "April 2026", payDate: "30/04/2026", gross: "₦450,000", deductions: "₦50,000", netPay: "₦400,000", status: "Paid" },
    { id: "QW456/01", payrollPeriod: "May 2026", payDate: "31/05/2026", gross: "₦450,000", deductions: "₦50,000", netPay: "₦400,000", status: "Paid" },
  ],
  timeOff: {
    daysPerYear: "20 Days",
    pendingRequests: "2 Requests",
    holidays: "10 Holidays",
    holidaysNote: "Upcoming June 12",
    daysUpcoming: "2 Days",
    daysUpcomingNote: "3 Days Taken",
    daysAvailable: "18 Days",
    leaveSummary: [
      { type: "Sick", duration: "2 Days", startDate: "31/01/2026", endDate: "31/01/2026", notes: "Flu recovery", status: "Approved" },
      { type: "Maternity", duration: "90 Days", startDate: "28/02/2026", endDate: "28/02/2026", notes: "Baby arrival", status: "Approved" },
      { type: "Annual", duration: "10 Days", startDate: "31/03/2026", endDate: "31/03/2026", notes: "Vacation", status: "Approved" },
      { type: "Parental", duration: "1 Day", startDate: "30/04/2026", endDate: "30/04/2026", notes: "Child care", status: "Pending" },
      { type: "Compassionate", duration: "1 Day", startDate: "31/05/2026", endDate: "31/05/2026", notes: "Family loss", status: "Pending" },
    ],
  },
  documents: [
    { name: "Employment Contract", uploadedOn: "20/04/2026", type: "DOCX", date: "20/04/2026" },
    { name: "Freelance Agreement", uploadedOn: "18/05/2026", type: "PDF", date: "18/05/2026" },
    { name: "Global Assignment Letter", uploadedOn: "15/03/2026", type: "XLSX", date: "15/05/2026" },
    { name: "Consultant Contract", uploadedOn: "22/05/2026", type: "PPTX", date: "25/05/2026" },
    { name: "Permanent Employee Agreement", uploadedOn: "30/04/2026", type: "PDF", date: "30/04/2026" },
  ],
};

const buildMember = (base: {
  id: string;
  name: string;
  role: string;
  category: MemberCategory;
  employmentType: string;
  countryCode: string;
  country: string;
  currency: string;
  payType: string;
  annualSalary: string;
  employeeId: string;
}): TeamMember => ({
  id: base.id,
  name: base.name,
  role: base.role,
  category: base.category,
  employmentType: base.employmentType,
  contractLabel: base.category === "contractor" ? "Contractor" : "Employee",
  countryCode: base.countryCode,
  country: base.country,
  currency: base.currency,
  payType: base.payType,
  status: "Active",
  email: `${base.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
  phone: "+234710203040",
  startDate: "1st May, 2026",
  dateOfBirth: detailTemplate.dateOfBirth,
  nationality: detailTemplate.nationality,
  addedBy: detailTemplate.addedBy,
  address: detailTemplate.address,
  banking: { ...detailTemplate.banking, accountName: base.name },
  employment: {
    ...detailTemplate.employment,
    jobTitle: base.role,
    employeeId: base.employeeId,
  },
  compensation: {
    ...detailTemplate.compensation,
    annualSalary: base.annualSalary,
  },
  payslips: detailTemplate.payslips,
  timeOff: detailTemplate.timeOff,
  documents: detailTemplate.documents,
});

export const FAKE_TEAM_MEMBERS: TeamMember[] = [
  buildMember({
    id: "john-smith",
    name: "John Smith",
    role: "Developer",
    category: "direct_employee",
    employmentType: "Direct Employee",
    countryCode: "US",
    country: "United States",
    currency: "USD",
    payType: "Salary",
    annualSalary: "$12,000,000",
    employeeId: "DMH-101",
  }),
  buildMember({
    id: "jane-doe",
    name: "Jane Doe",
    role: "Accountant",
    category: "contractor",
    employmentType: "Contractor",
    countryCode: "CA",
    country: "Canada",
    currency: "CAD",
    payType: "Hourly",
    annualSalary: "CAD 12,000,000",
    employeeId: "DMH-102",
  }),
  buildMember({
    id: "robert-jones",
    name: "Robert Jones",
    role: "Technician",
    category: "global_employee",
    employmentType: "Global Employee",
    countryCode: "MX",
    country: "Mexico",
    currency: "MXN",
    payType: "Salary",
    annualSalary: "MXN 12,000,000",
    employeeId: "DMH-103",
  }),
  buildMember({
    id: "mary-brown",
    name: "Mary Brown",
    role: "Analyst",
    category: "contractor",
    employmentType: "Contractor",
    countryCode: "FR",
    country: "France",
    currency: "EUR",
    payType: "Milestone",
    annualSalary: "€12,000,000",
    employeeId: "DMH-104",
  }),
  buildMember({
    id: "michael-davis",
    name: "Michael Davis",
    role: "Developer",
    category: "direct_employee",
    employmentType: "Direct Employee",
    countryCode: "DE",
    country: "Germany",
    currency: "EUR",
    payType: "Salary",
    annualSalary: "€12,000,000",
    employeeId: "DMH-112",
  }),
];
