import type { OnboardingHire } from "@/data/onboarding-fake-data";

export const SelfOnboardingStep = ({ hire }: { hire: OnboardingHire }) => {
  const [done, total] = hire.documentationProgress.split("/").map(Number);
  const percent = total > 0 ? (done / total) * 100 : 0;

  return (
    <div className="space-y-6 py-10">
      <div className="flex items-center justify-center flex-col">
        <h1 className="h5 font-bold text-(--color-text-heading)">
          {hire.name} is Onboarding
        </h1>
        <p className="text-sm text-(--color-text-body) text-start mt-2">
          you will be notified once they are done with
          <br />
          their onboarding process
        </p>
      </div>

      <div className="max-w-sm mx-auto mt-10 text-left">
        <div className="flex items-center justify-between body font-semibold text-[#363146] mb-2">
          <span>Progress</span>
          <span>{hire.documentationProgress}</span>
        </div>
        <div className="h-5 rounded-full bg-[#EAEAF2] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#3C329D]"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-xs text-[#8B83A4] mt-2">Documentation</p>
      </div>
    </div>
  );
};
