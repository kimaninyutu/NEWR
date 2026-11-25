import { useEffect, useMemo, useRef } from "react";
import { CloseIcon } from "@/components/shared/icons";
import { readSignedAgreementId } from "./pending-wallet-currency";

interface ProviderTermsStepProps {
  termsUrl: string;
  submitting?: boolean;
  onAccepted: (signedAgreementId: string) => void;
  onClose: () => void;
}

const ProviderTermsStep = ({ termsUrl, submitting = false, onAccepted, onClose }: ProviderTermsStepProps) => {
  const accepted = useRef(false);
  const allowedOrigins = useMemo(() => {
    const origins = [window.location.origin];
    try {
      origins.push(new URL(termsUrl).origin);
    } catch {
      // An unparsable URL can't load in the iframe either.
    }
    return origins;
  }, [termsUrl]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!allowedOrigins.includes(event.origin) || accepted.current) return;
      const signedAgreementId = readSignedAgreementId(event.data);
      if (!signedAgreementId) return;
      accepted.current = true;
      onAccepted(signedAgreementId);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [allowedOrigins, onAccepted]);

  return (
    <div className="bg-white rounded w-[560px] max-w-[95vw] flex flex-col max-h-[90vh]">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <div>
          <h2 className="h6 text-(--color-text-heading)">Accept our banking partner's terms</h2>
          <p className="body-sm text-(--color-text-body) mt-1">
            Your business details are ready. Accept the terms below to submit them.
          </p>
        </div>
        <button
          onClick={onClose}
          type="button"
          aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>
      <div className="px-6 pb-6">
        {submitting ? (
          <p className="body-sm text-(--color-text-body) py-10 text-center">Submitting your verification…</p>
        ) : (
          <iframe
            src={termsUrl}
            title="Banking partner terms of service"
            className="w-full h-[60vh] rounded border border-[#EEEEF4]"
          />
        )}
      </div>
    </div>
  );
};

export default ProviderTermsStep;
