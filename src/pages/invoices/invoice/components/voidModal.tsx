import { useState } from "react";

interface VoidModalProps {
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

const VoidModal = ({ onConfirm, onClose }: VoidModalProps) => {
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="bg-white rounded-lg w-[420px] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-[#1D1A27] mb-1">
          Void Invoice
        </h2>
        <p className="text-sm text-[#514A68] mb-4">
          This will cancel the invoice. The client will be notified.
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for voiding (optional)"
          className="w-full border border-[#DFDFEA] rounded px-3 py-2 text-sm text-[#1D1A27] resize-none h-24 focus:outline-none focus:border-[#3C329D]"
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors text-sm">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(reason)}
            className="flex-1 py-2.5 rounded font-semibold text-white bg-[#F04C4C] hover:bg-[#d63d3d] transition-colors text-sm">
            Void Invoice
          </button>
        </div>
      </div>
    </div>
  );
};


export default VoidModal;