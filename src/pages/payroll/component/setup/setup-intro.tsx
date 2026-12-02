import Button from "@/components/shared/form/button";
import { SetupCogIllustration } from "./illustrations";

export const SetupIntro = ({ onStart }: { onStart: () => void }) => (
  <section className="flex min-h-[calc(100vh-160px)] flex-col items-center justify-center gap-6 text-center">
    <SetupCogIllustration />
    <div className="space-y-4">
      <h1 className="h5 text-[#1D1A27]">Setup Payroll</h1>
      <p className="mx-auto max-w-[240px] body-md text-left text-[#363146]">
        Complete these simple steps to set up your payroll
      </p>
    </div>
    <Button size="SMALL" className="normal-case" onClick={onStart}>
      Get Started
    </Button>
  </section>
);
