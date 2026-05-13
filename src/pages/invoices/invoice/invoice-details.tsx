import { ArrowLeft } from "@/components/shared/icons";
import { useNavigate } from "react-router";
import InvoiceTemplateOne from "./components/invoice-templates/invoice-template-one";
import { MOCK_INVOICE_DATA } from "@/utils/constants/mock-data";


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

      <div className="boxWidth mt-8 flex items-start gap-6">
        <div className="flex-1 min-w-0">
          <InvoiceTemplateOne data={MOCK_INVOICE_DATA} />
        </div>

        <div className="min-w-[404px] shrink-0 bg-white p-6 border border-[#EEEEF4] rounded">
          <h3 className="text-xl font-bold text-[#1D1A27] mb-6">
            Payment Details
          </h3>
          <div className=" p-6 mb-6">
            <div className="space-y-6 w-[356px] p-4 border border-[#EEEEF4]">
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">Amount</span>
                <span className="text-[14px] font-medium text-[#363146]">
                  $120,000.00
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">Status</span>
                <span className="text-[14px] font-medium text-[#0DB200]">
                  Completed
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">
                  Transaction ID
                </span>
                <span className="text-[14px] font-medium text-[#363146]">
                  5S6YSTBYT8S778....
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">
                  Transaction Type
                </span>
                <span className="text-[14px] font-medium text-[#363146]">
                  Wallet Transfer
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">
                  Payment Method
                </span>
                <span className="text-[14px] font-medium text-[#363146]">
                  CAD Wallet
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">Recipient</span>
                <span className="text-[14px] font-medium text-[#363146]">
                  @johndoe.rolla
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">Time</span>
                <span className="text-[14px] font-medium text-[#363146]">
                  09:23
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#514A68]">Date</span>
                <span className="text-[14px] font-medium text-[#363146]">
                  Mar 9, 2026
                </span>
              </div>
            </div>
          </div>
          <button className="w-full py-3.5 rounded bg-[#3C329D] text-white font-semibold text-[14px] hover:bg-[#342a8d] transition-colors">
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetails;
