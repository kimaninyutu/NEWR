import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";

const SUPPORT_EMAIL = "support@getrolla.com";

const CadUnavailableModal = () => {
  const { closeModal } = useModal();

  return (
    <div className="bg-white rounded w-full max-w-[460px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">
          CAD wallet temporarily unavailable
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={closeModal}
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="space-y-3 px-6 pb-6 flex flex-col gap-3 body-md text-(--color-text-body)">
        <p>
          We&rsquo;re upgrading our Canadian dollar infrastructure and
          integrating with a new provider. During this time, CAD wallet
          features are paused. Your funds are safe, and your other currency
          wallets are not affected.
        </p>
        <p>
          Need Canadian dollars in the meantime? Contact{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold text-(--color-text-active) underline">
            {SUPPORT_EMAIL}
          </a>{" "}
          and we can manually fund your Canadian bank account.
        </p>
        <p>We&rsquo;ll confirm by email as soon as CAD is restored.</p>
      </div>

      <div className="px-6 pb-6">
        <Button className="w-full" onClick={closeModal}>
          Got it
        </Button>
      </div>
    </div>
  );
};

export default CadUnavailableModal;
