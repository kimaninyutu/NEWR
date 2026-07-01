import type { Payment } from "@/utils/lib/types/invoice.types";

const ReceiptFileRow = ({ payment }: { payment: Payment }) => {
    if (!payment.receipt_url) return null;
    return (
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#1D1A27] mb-3">Receipt File</p>
        <div className="border border-dashed border-[#DFDFEA] rounded-lg p-3 mb-3">
          <div className="flex items-center gap-2 text-sm text-[#363146]">
            <svg className="w-4 h-4 text-[#3C329D] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="font-medium">{payment.receipt_filename || "Invoice Receipt"}</span>
            <span className="text-[#8B83A4]">PDF (5MB)</span>
          </div>
        </div>
        <div className="flex gap-6 text-sm">
          <a href={payment.receipt_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[#3C329D] hover:underline">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Preview
          </a>
          <a href={payment.receipt_url} download className="flex items-center gap-1 text-[#3C329D] hover:underline">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </a>
        </div>
      </div>
    );
  };

  
  export default ReceiptFileRow;