export const FAKE_DATA = [
  {
    id: "AX205-11",
    client: "Globex Corp",
    date: "10/12/2024",
    amount: "₦20,000",
    status: "Paid",
  },
  {
    id: "RF789-02",
    client: "Initech",
    date: "09/01/2024",
    amount: "$5,100",
    status: "Overdue",
  },
  {
    id: "QD123-05",
    client: "Stark Industries",
    date: "08/15/2023",
    amount: "$35,000",
    status: "Pending",
  },
  {
    id: "WE456-08",
    client: "Wayne Enterprises",
    date: "07/22/2023",
    amount: "£23,000",
    status: "Paid",
  },
  {
    id: "ZX789-03",
    client: "Oscorp",
    date: "06/03/2023",
    amount: "₦12,500",
    status: "Pending",
  },
  {
    id: "KI567-01",
    client: "Cyberdyne Systems",
    date: "05/18/2023",
    amount: "$5,100",
    status: "Overdue",
  },
  {
    id: "PL234-07",
    client: "Umbrella Corp",
    date: "04/04/2023",
    amount: "$35,000",
    status: "Pending",
  },
  {
    id: "VB890-09",
    client: "Gekko & Co",
    date: "03/11/2023",
    amount: "£23,000",
    status: "Paid",
  },
  {
    id: "NM345-04",
    client: "Dunder Mifflin",
    date: "02/27/2023",
    amount: "₦12,500",
    status: "Draft",
  },
];

export const CLIENT_DATA = [
  {
    id: "1",
    companyName: "Globex Corp",
    email: "info@globex.com",
    country: "United States",
    currency: "USD",
  },
  {
    id: "2",
    companyName: "Initech",
    email: "contact@initech.io",
    country: "Canada",
    currency: "CAD",
  },
  {
    id: "3",
    companyName: "Stark Industries",
    email: "sales@starkindustries.com",
    country: "Mexico",
    currency: "MXN",
  },
  {
    id: "4",
    companyName: "Wayne Enterprises",
    email: "support@wayneenterprises.com",
    country: "Nigeria",
    currency: "NGN",
  },
  {
    id: "5",
    companyName: "Oscorp",
    email: "info@oscorptech.com",
    country: "Germany",
    currency: "EUR",
  },
  {
    id: "6",
    companyName: "LexCorp",
    email: "info@lexcorp.com",
    country: "France",
    currency: "EUR",
  },
  {
    id: "7",
    companyName: "Omni Consumer Products",
    email: "contact@omnicorp.io",
    country: "Japan",
    currency: "JPY",
  },
  {
    id: "8",
    companyName: "Cyberdyne Systems",
    email: "sales@cyberdyne.com",
    country: "China",
    currency: "CNY",
  },
  {
    id: "9",
    companyName: "Tyrell Corporation",
    email: "support@tyrell.com",
    country: "India",
    currency: "INR",
  },
];

export const MOCK_INVOICE_DATA = {
  invoiceNumber: "INV-2024-001",
  issueDate: "12/04/2026",
  dueDate: "12/04/2026",
  billedTo: {
    name: "Dunder Mifflin Inc",
    address: "42 Snowbird Drive, Banff",
    location: "Alberta , Canada",
  },
  items: [
    {
      id: "1",
      description: "3 Barrel of the good stuff",
      quantity: 3,
      unitPrice: 20000,
      total: 60000,
    },
    {
      id: "2",
      description: "4 Barrel of Palm oil",
      quantity: 4,
      unitPrice: 10000,
      total: 40000,
    },
    {
      id: "3",
      description: "2 Barrel of groundnut oil",
      quantity: 2,
      unitPrice: 10000,
      total: 20000,
    },
  ],
  subtotal: 120000,
  tax: 0,
  discount: 0,
  total: 120000,
  logo: "/assets/kaoun-logo.png",
  companyName: "Kaoun",
  notes: `
This is a computerized document and hence does not carry any signature.

To ensure correct payment for your event, products, and services, kindly quote the Event ID number and/or Invoice number while processing payments.

Cheques/Bankers Drafts should be made payable to KAOUN International FZE.

Bank transfers should be made (net of all bank charges) as follows:

— In US Dollars (USD) —
Beneficiary A/C Name: KAOUN International FZE  
IBAN: AE950260001025941699102  
Bank: Emirates NBD, Dubai, U.A.E.  
SWIFT: EBILAEAD  

— In UAE Dirhams (AED) —
Beneficiary A/C Name: KAOUN International FZE  
IBAN: AE870260001015941699101  
Bank: Emirates NBD, Dubai, U.A.E.  
SWIFT: EBILAEAD
`,
};

export const currencies = [
  { value: "CAD", label: "CAD" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "NGN", label: "NGN" },
  { value: "GBP", label: "GBP" },
];
