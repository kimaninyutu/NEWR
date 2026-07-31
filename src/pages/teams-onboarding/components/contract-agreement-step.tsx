import type { OnboardingHire } from "@/data/onboarding-fake-data";
import Button from "@/components/shared/form/button";
import { EyeCloseIcon } from "@/components/shared/icons";

const DownloadIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M19 13V14.2C19 15.8802 19 16.7202 18.673 17.362C18.3854 17.9265 17.9265 18.3854 17.362 18.673C16.7202 19 15.8802 19 14.2 19H5.8C4.11984 19 3.27976 19 2.63803 18.673C2.07354 18.3854 1.6146 17.9265 1.32698 17.362C1 16.7202 1 15.8802 1 14.2V13M5 8L10 13L15 8M10 13V1"
      stroke="#514A68"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const ContractAgreementStep = ({
  hire,
  onActivate,
}: {
  hire: OnboardingHire;
  onActivate: () => void;
}) => (
  <div className="space-y-5 py-10">
    <div className="flex items-center justify-center flex-col">
      <h1 className="h5 font-bold text-(--color-text-heading)">
        Contract Agreement
      </h1>
      <p className="w-[446px] body text-(--color-text-body) text-start mt-2">
        Attached is the finalized contract agreement, fully executed by the
        contractor, for your review.
      </p>
    </div>
    <div className="max-w-md h-[128px] mx-auto mt-8 border border-dashed border-[#DFDFEA] rounded p-4 flex items-center justify-center gap-3 bg-white">
      <DownloadIcon />
      <span className="text-xs font-medium text-[#514A68]">
        {hire.contractFile.name}
      </span>
      <span className="text-xs text-[#514A68]">
        {hire.contractFile.type} ({hire.contractFile.size})
      </span>
    </div>

    <div className="flex items-center justify-center gap-2">
      <EyeCloseIcon />
      <button
        onClick={() => console.log("Preview document", hire.contractFile.name)}
        className="text-sm text-[#3C329D] font-medium hover:underline cursor-pointer">
        Preview Document
      </button>
    </div>

    <div className="flex items-center gap-4 max-w-md mx-auto mt-8">
      <Button
        onClick={() => console.log("Download", hire.contractFile.name)}
        color="WHITE"
        className="flex-1">
        Download
      </Button>
      <Button onClick={onActivate} className="flex-1">
        Activate Contract
      </Button>
    </div>
  </div>
);
