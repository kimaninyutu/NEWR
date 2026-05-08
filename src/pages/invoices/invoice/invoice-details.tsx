import { ArrowLeft } from "@/components/shared/icons";
import { useNavigate } from "react-router";
import InvoiceTemplateOne from "./components/invoice-templates/invoice-template-one";

const MOCK_INVOICE_DATA = {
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

const InvoiceDetails = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-8">
        <div className="flex items-center">
          <div className="mr-4">
            <div className="flex items-center gap-5">
              <span
                onClick={() => navigate("/invoices")}
                className="cursor-pointer"
              >
                <ArrowLeft />
              </span>
              <p className="text-[20px] font-semibold text-[#1D1A27]">
                INV -2024-001
              </p>
            </div>
            <p className="text-base font-medium text-[#514A68]">
              Invoice from Rolla Business
            </p>
          </div>

          <p className=" flex items-center gap-3 text-[16px] text-[#078900] border border-[#078900] bg-[#EEFFEB] rounded  py-2 px-3">
            Paid{" "}
            <svg
              width="19"
              height="19"
              viewBox="0 0 19 19"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.66671 9.16536L8.33337 10.832L12.0834 7.08203M14.0844 3.33079C14.256 3.74581 14.5853 4.0757 15.0001 4.24792L16.4544 4.85035C16.8694 5.02227 17.1992 5.35203 17.3711 5.76708C17.543 6.18213 17.543 6.64848 17.3711 7.06354L16.7691 8.51687C16.5971 8.9321 16.5969 9.39893 16.7697 9.81396L17.3706 11.2669C17.4558 11.4724 17.4997 11.6928 17.4997 11.9153C17.4998 12.1379 17.456 12.3582 17.3708 12.5638C17.2857 12.7694 17.1608 12.9562 17.0034 13.1136C16.8461 13.2709 16.6592 13.3957 16.4536 13.4808L15.0003 14.0828C14.5853 14.2544 14.2555 14.5837 14.0832 14.9985L13.4808 16.4529C13.3089 16.8679 12.9792 17.1977 12.5641 17.3696C12.1491 17.5415 11.6828 17.5415 11.2677 17.3696L9.81444 16.7676C9.39939 16.5961 8.93323 16.5965 8.51844 16.7686L7.06412 17.3702C6.64931 17.5417 6.18338 17.5415 5.76868 17.3698C5.35398 17.198 5.02442 16.8686 4.85238 16.454L4.24981 14.9992C4.07821 14.5842 3.74883 14.2543 3.33408 14.0821L1.87976 13.4796C1.4649 13.3078 1.13525 12.9782 0.963276 12.5634C0.791298 12.1486 0.791064 11.6825 0.962627 11.2675L1.56459 9.81416C1.73609 9.39909 1.73574 8.93291 1.56362 8.5181L0.962518 7.06268C0.877293 6.85711 0.83341 6.63676 0.833374 6.41423C0.833338 6.19169 0.877151 5.97132 0.96231 5.76573C1.04747 5.56013 1.1723 5.37332 1.32968 5.21599C1.48706 5.05866 1.67389 4.93388 1.87951 4.84878L3.33279 4.2468C3.74743 4.07534 4.07711 3.74636 4.24946 3.33208L4.85186 1.87771C5.02377 1.46265 5.35352 1.13289 5.76856 0.960972C6.1836 0.789051 6.64993 0.789051 7.06497 0.960972L8.51825 1.56296C8.9333 1.73446 9.39946 1.73411 9.81425 1.56199L11.2692 0.961906C11.6842 0.790081 12.1504 0.790116 12.5654 0.962003C12.9803 1.13389 13.31 1.46355 13.482 1.8785L14.0845 3.33331L14.0844 3.33079Z"
                stroke="#0DB200"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </p>
        </div>

        {/* download btn */}
        <div className="flex items-center gap-5">
          <button className="flex items-center gap-2 px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] transition-colors whitespace-nowrap">
            Download PDF
          </button>
          <button className="flex items-center gap-2 px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] transition-colors whitespace-nowrap">
            Print Copy
          </button>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-6">
        <div className="flex-1 min-w-0">
          <InvoiceTemplateOne data={MOCK_INVOICE_DATA} />
        </div>
        <div className="w-[404px] shrink-0 bg-white border border-[#EEEEF4] rounded p-6">
          <h3 className="font-semibold text-[#1D1A27] mb-4">
            Invoice Settings
          </h3>
          {/* Placeholder for future sidebar settings */}
          <p className="text-sm text-[#8B83A4]">
            Actions and settings will go here.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetails;
