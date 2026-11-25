import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollSettings } from "@/utils/lib/types/payroll.types";
import { PayRunStepper } from "../payruns/components/payrun-stepper";
import { usePayrun } from "../payruns/context/use-payrun";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import {
  createScheduleValues,
  firstPayDate,
  scheduleFrequencyFor,
  toCreateScheduleRequest,
} from "../payruns/schedule";
import { AuthorizationStep } from "./authorization-step";
import {
  AUTHORIZATION_STEP,
  setupSteps,
  taxInfoFromDetails,
  toTaxDetails,
} from "./data";
import { ScheduleStep } from "./schedule-step";
import { SetupIntro } from "./setup-intro";
import { TaxInfoStep } from "./tax-info-step";
import { sharedPayFrequency, type TeamMember } from "./team-members";
import { TeamStep } from "./team-step";
import { useSetupActions } from "./use-setup-actions";
import { WalletStep } from "./wallet-step";

const FIRST_STEP = 1;

interface PayrollSetupProps {
  businessId: string;
  /** What the wizard saved on an earlier visit, used to prefill the steps. */
  settings: PayrollSettings;
  /** Called once setup is complete and the business has dismissed the result. */
  onCompleted: () => void;
}

const COMPLETED_MESSAGE =
  "Your payroll setup is complete. Your team, payroll wallet, tax information, and pay schedule are configured. You're ready for the next step.";

const scheduleFailedMessage = (reason: string) =>
  `Your payroll setup is complete, but your first pay schedule could not be finished: ${reason} Open Pay Runs to check it and add your team.`;

/**
 * First-run payroll onboarding: Team -> Pay Schedule -> Wallet -> Tax info ->
 * Authorization (only while tax filing is on). Rendered in place of the
 * payroll tabs until the API reports setup as completed.
 */
export const PayrollSetup = ({ businessId, settings, onCompleted }: PayrollSetupProps) => {
  const { openModal } = useModal();
  // Until Pay Runs reads the API, it still shows its schedule card from this flag.
  const { setScheduleStatus } = usePayrun();
  const actions = useSetupActions(businessId);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(FIRST_STEP);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [schedule, setSchedule] = useState(() => createScheduleValues());
  const [walletId, setWalletId] = useState(settings.wallet?.account_id ?? "");
  const [taxInfo, setTaxInfo] = useState(() => taxInfoFromDetails(settings.tax_details));

  const steps = settings.tax_filing_enabled
    ? setupSteps
    : setupSteps.filter(({ id }) => id !== AUTHORIZATION_STEP);
  const isLastStep = step === steps.length;

  const goToStep = (next: number) => {
    actions.clearSaveError();
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const goNext = () => goToStep(step + 1);
  const goBack = () => (step === FIRST_STEP ? setStarted(false) : goToStep(step - 1));

  // Employees join a schedule only on their own pay frequency, so start the
  // schedule on the one the chosen team shares.
  const continueFromTeam = () => {
    const frequency = scheduleFrequencyFor(sharedPayFrequency(members));
    if (frequency && frequency !== schedule.frequency)
      setSchedule(createScheduleValues(frequency));
    goNext();
  };

  const finishSetup = () => {
    const payDate = firstPayDate(schedule);
    if (!payDate) return;
    actions.finish(
      toCreateScheduleRequest(schedule, payDate, walletId),
      members.map(({ id }) => id),
      (scheduleError) =>
        openModal(
          <PayrunStatusModal
            title="Payroll setup completed"
            message={scheduleError ? scheduleFailedMessage(scheduleError) : COMPLETED_MESSAGE}
            buttonText="Go to payroll"
            onDone={() => {
              if (!scheduleError) setScheduleStatus("active");
              onCompleted();
            }}
          />,
        ),
    );
  };

  if (!started) return <SetupIntro onStart={() => setStarted(true)} />;

  const navigation = { onBack: goBack, busy: actions.busy, error: actions.saveError || undefined };

  return (
    <section className="pb-12 pt-7">
      <PayRunStepper steps={steps} activeStep={step} onBack={goBack} />
      <div className="mt-12">
        {step === 1 && (
          <TeamStep
            members={members}
            onMembersChange={setMembers}
            onBack={goBack}
            onContinue={continueFromTeam}
          />
        )}
        {step === 2 && (
          <ScheduleStep
            values={schedule}
            onChange={setSchedule}
            onContinue={() => actions.save({ first_pay_date: firstPayDate(schedule) }, goNext)}
            {...navigation}
          />
        )}
        {step === 3 && (
          <WalletStep
            selectedWalletId={walletId}
            onSelect={setWalletId}
            onContinue={() => actions.save({ wallet_account_id: walletId }, goNext)}
            {...navigation}
          />
        )}
        {step === 4 && (
          <TaxInfoStep
            values={taxInfo}
            onChange={setTaxInfo}
            continueLabel={isLastStep ? "Complete setup" : "Continue"}
            onContinue={() =>
              actions.save(
                { tax_details: toTaxDetails(taxInfo) },
                isLastStep ? finishSetup : goNext,
              )
            }
            {...navigation}
            error={navigation.error ?? (actions.finishError || undefined)}
          />
        )}
        {step === AUTHORIZATION_STEP && (
          <AuthorizationStep onBack={goBack} onComplete={finishSetup} />
        )}
      </div>
    </section>
  );
};
