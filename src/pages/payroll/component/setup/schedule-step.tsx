import { ActionFooter } from "../../common/action-footer";
import { ScheduleFields } from "../payruns/components/schedule-fields";
import { isScheduleValid, type ScheduleValues } from "../payruns/schedule";
import { StepCard, StepLayout } from "./step-layout";

interface ScheduleStepProps {
  values: ScheduleValues;
  onChange: (values: ScheduleValues) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const ScheduleStep = ({ values, onChange, onBack, onContinue }: ScheduleStepProps) => (
  <StepLayout
    title="Set your first pay schedule"
    descriptionClassName="max-w-[352px] mx-auto"
    description="Choose how often you want to pay your team and when each pay period begins and ends"
    footer={
      <ActionFooter
        onBack={onBack}
        onPrimary={onContinue}
        primaryDisabled={!isScheduleValid(values)}
      />
    }>
    <StepCard>
      <ScheduleFields values={values} onChange={onChange} />
    </StepCard>
  </StepLayout>
);
