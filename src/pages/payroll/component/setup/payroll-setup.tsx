import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { PayRunStepper } from "../payruns/components/payrun-stepper";
import { usePayrun } from "../payruns/context/use-payrun";
import type { AvailableEmployee } from "../payruns/data";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import { createScheduleValues } from "../payruns/schedule";
import { AuthorizationStep } from "./authorization-step";
import { emptyTaxInfo, setupSteps } from "./data";
import { ScheduleStep } from "./schedule-step";
import { SetupIntro } from "./setup-intro";
import { TaxInfoStep } from "./tax-info-step";
import { TeamStep } from "./team-step";
import { WalletStep } from "./wallet-step";

const FIRST_STEP = 1;

/**
 * First-run payroll onboarding: Team -> Pay Schedule -> Wallet -> Tax info ->
 * Authorization. Rendered in place of the payroll tabs until it is completed.
 */
export const PayrollSetup = () => {
  const { openModal } = useModal();
  const { setSetupComplete, setScheduleStatus, selectedWalletId, setSelectedWalletId } =
    usePayrun();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(FIRST_STEP);
  const [members, setMembers] = useState<AvailableEmployee[]>([]);
  const [schedule, setSchedule] = useState(() => createScheduleValues());
  const [taxInfo, setTaxInfo] = useState(emptyTaxInfo);

  const goToStep = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const goNext = () => goToStep(step + 1);
  const goBack = () => (step === FIRST_STEP ? setStarted(false) : goToStep(step - 1));

  const completeSetup = () =>
    openModal(
      <PayrunStatusModal
        title="Payroll setup completed"
        message="Your payroll setup is complete. Your team, payroll wallet, tax information, and pay schedule are configured. You're ready for the next step."
        buttonText="Go to payroll"
        onDone={() => {
          setScheduleStatus("active");
          setSetupComplete(true);
        }}
      />,
    );

  if (!started) return <SetupIntro onStart={() => setStarted(true)} />;

  const navigation = { onBack: goBack, onContinue: goNext };

  return (
    <section className="pb-12 pt-7">
      <PayRunStepper steps={setupSteps} activeStep={step} onBack={goBack} />
      <div className="mt-12">
        {step === 1 && <TeamStep members={members} onMembersChange={setMembers} {...navigation} />}
        {step === 2 && <ScheduleStep values={schedule} onChange={setSchedule} {...navigation} />}
        {step === 3 && (
          <WalletStep
            selectedWalletId={selectedWalletId}
            onSelect={setSelectedWalletId}
            {...navigation}
          />
        )}
        {step === 4 && <TaxInfoStep values={taxInfo} onChange={setTaxInfo} {...navigation} />}
        {step === 5 && <AuthorizationStep onBack={goBack} onComplete={completeSetup} />}
      </div>
    </section>
  );
};
