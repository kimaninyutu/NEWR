import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import type { PayrollMetadata } from "@/utils/lib/types/payroll.types";
import { ActionFooter } from "../../common/action-footer";
import { metadataOptions } from "../../common/metadata-options";
import { usePayrollRead } from "../../common/use-payroll-read";
import { isTaxInfoComplete, taxCountryOptions, type TaxInfo } from "./data";
import { StepCard, StepLayout } from "./step-layout";

interface TaxInfoStepProps {
  values: TaxInfo;
  onChange: (values: TaxInfo) => void;
  onBack: () => void;
  onContinue: () => void;
  /** "Continue", or "Complete setup" when this is the last step. */
  continueLabel: string;
  busy: boolean;
  error?: string;
}

export const TaxInfoStep = ({
  values,
  onChange,
  onBack,
  onContinue,
  continueLabel,
  busy,
  error,
}: TaxInfoStepProps) => {
  const metadata = usePayrollRead<PayrollMetadata>("metadata");
  const frequencyOptions = metadataOptions(metadata.data?.remittance_frequencies);

  const setField = (field: keyof TaxInfo, value: string) =>
    onChange({ ...values, [field]: value });

  return (
    <StepLayout
      title="Add your tax information"
      descriptionClassName="max-w-[408px] mx-auto"
      description="Provide your business's federal and provincial tax details to help ensure payroll taxes are handled correctly."
      footer={
        <ActionFooter
          onBack={onBack}
          onPrimary={onContinue}
          primaryLabel={continueLabel}
          primaryDisabled={busy || !isTaxInfoComplete(values)}
          error={error ?? metadata.error}
        />
      }>
      <StepCard className="space-y-5">
        <Select
          name="country"
          label="Country"
          optional
          options={taxCountryOptions}
          value={values.country}
          onChange={(event) => setField("country", event.target.value)}
        />

        <h2 className="pt-5 body-md-medium text-[#1D1A27]">Federal</h2>
        <Input
          name="businessNumber"
          label="Business Number"
          placeholder="123456789RP0001"
          value={values.businessNumber}
          onChange={(event) => setField("businessNumber", event.target.value)}
        />
        <Input
          name="referenceNumber"
          label="Reference Number"
          optional
          placeholder="123456789RP0001"
          value={values.referenceNumber}
          onChange={(event) => setField("referenceNumber", event.target.value)}
        />
        <Input
          name="taxForm"
          label="Payroll tax Form"
          optional
          helperText="This form is used to calculate and submit your payroll taxes to the CRA."
          placeholder="Form PD7A"
          value={values.taxForm}
          onChange={(event) => setField("taxForm", event.target.value)}
        />
        <Select
          name="federalFrequency"
          label="Tax Payment Frequency"
          optional
          options={frequencyOptions}
          value={values.federalFrequency}
          onChange={(event) => setField("federalFrequency", event.target.value)}
        />

        <h2 className="pt-5 body-md-medium text-[#1D1A27]">Provincial</h2>
        <Select
          name="provincialFrequency"
          label="Tax Payment Frequency"
          optional
          options={frequencyOptions}
          value={values.provincialFrequency}
          onChange={(event) => setField("provincialFrequency", event.target.value)}
        />
      </StepCard>
    </StepLayout>
  );
};
