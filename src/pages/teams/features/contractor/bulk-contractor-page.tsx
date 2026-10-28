import { FormProvider } from "react-hook-form";
import Button from "@/components/shared/form/button";
import FileInput from "@/components/shared/form/file-input";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import HireWizardProgress from "../../common/hire-wizard-progress";
import AgreementChoice from "./components/agreement-choice";
import AgreementDocumentRow from "./components/agreement-document-row";
import AgreementSigning from "./components/agreement-signing";
import BulkContractorUpload from "./components/bulk-contractor-upload";
import BulkContractorReview from "./components/bulk-contractor-review";
import BulkContractorEditor from "./components/bulk-contractor-editor";
import { downloadContractorTemplate } from "./bulk-contractors";
import { useBulkContractorOnboarding } from "./use-bulk-contractor-onboarding";
import HiringFormProvider from "../../common/hiring-form-provider";
import { useHiringMetadata } from "../../hooks/hiring-form-context";

const steps = [
  { label: "Upload" },
  { label: "Review" },
  { label: "Agreement" },
];
const titles = ["Upload Contractors", "Review", "Agreement"];
const descriptions = [
  "Upload a CSV file containing your contractors' details",
  "Verify that all contractor information has been imported without errors",
  "Ensure compliance by uploading contractor agreements, and other required documents.",
];

function BulkContractorContent() {
  const metadata = useHiringMetadata();
  const {
    methods,
    agreement,
    signature,
    step,
    file,
    setFile,
    rows,
    setRows,
    editing,
    setEditing,
    error,
    setError,
    busy,
    dialog,
    setDialog,
    invitedCount,
    changeAgreementFile,
    selectAgreement,
    finish,
    back,
    next,
    upload,
    invite,
  } = useBulkContractorOnboarding();
  return (
    <FormProvider {...methods}>
      <div className="min-h-screen px-6 py-6 body-sm text-(--color-text-body)">
        <HireWizardProgress
          steps={steps}
          activeStep={step}
          onBack={back}
          variant="contractor-updated"
        />
        <header className="mx-auto mb-12 max-w-[430px] text-center">
          <h1 className="h6 text-(--color-text-heading)">{titles[step]}</h1>
          <p className="mt-4 body-sm text-(--color-text-caption)">
            {descriptions[step]}
          </p>
        </header>
        {step === 0 && (
          <div className="mx-auto max-w-[584px]">
            <BulkContractorUpload
              file={file}
              onChange={(value) => {
                setFile(value);
                setError("");
                setRows([]);
              }}
              onDownloadTemplate={() => downloadContractorTemplate(metadata)}
              error={error}
            />
          </div>
        )}
        {step === 1 && (
          <div className="mx-auto max-w-[1100px]">
            <BulkContractorReview rows={rows} onEdit={setEditing} />
          </div>
        )}
        {step === 2 && (
          <>
            <section className="mx-auto max-w-[584px] space-y-6 bg-(--color-surface-primary) p-6">
              <AgreementChoice
                bulk
                value={agreement}
                onChange={selectAgreement}
              />
              {agreement === "standard" && (
                <div>
                  <h2 className="mb-3 body-sm-medium">Rolla Agreement</h2>
                  <AgreementDocumentRow />
                </div>
              )}
              {agreement === "upload" && (
                <FileInput
                  name="bulk_agreement"
                  label="Contract Agreement"
                  accept=".jpg,.jpeg,.png,.pdf"
                  acceptedMimeTypes={metadata.uploads.accepted_mime_types}
                  maxSizeBytes={metadata.uploads.max_size_bytes}
                  onChange={changeAgreementFile}
                />
              )}
            </section>
            {agreement === "standard" && (
              <div className="mx-auto mt-6 max-w-[620px]">
                <AgreementSigning
                  showDocument={false}
                  value={signature}
                  onChange={(value) => {
                    methods.setValue("agreement_signature", value);
                    setError("");
                  }}
                />
              </div>
            )}
          </>
        )}
        {step !== 0 && error && (
          <p
            role="alert"
            className="mx-auto mt-4 max-w-[584px] body-xs text-(--color-text-error)"
          >
            {error}
          </p>
        )}
        {(step < 2 || agreement) && (
          <Button
            size="SMALL"
            className="mx-auto mt-12"
            disabled={busy}
            onClick={step === 2 ? upload : next}
          >
            {step === 2 ? "Upload Contractors" : "Continue"}
          </Button>
        )}
        {editing && (
          <BulkContractorEditor
            key={editing.id}
            row={editing}
            rows={rows}
            onClose={() => setEditing(undefined)}
            onSave={(updated) => {
              setRows((values) =>
                values.map((row) => (row.id === updated.id ? updated : row)),
              );
              setEditing(undefined);
              setError("");
            }}
          />
        )}
        <Modal
          isOpen={!!dialog}
          onClose={() => {
            if (!busy) setDialog(undefined);
          }}
          closeOnOutsideClick={!busy}
          className=""
        >
          {dialog === "uploaded" ? (
            <SuccessModal
              isOpen
              title="Contractors Uploaded"
              message="Would you like to send onboarding invitations to the contractors now?"
              buttonText="Invite"
              busy={busy}
              onClose={invite}
              secondaryAction={{ label: "Send later", onClick: finish }}
            />
          ) : dialog === "invited" ? (
            <SuccessModal
              isOpen
              title="Onboarding Invite Sent"
              message={`You have successfully invited ${invitedCount} contractors`}
              onClose={finish}
            />
          ) : null}
        </Modal>
      </div>
    </FormProvider>
  );
}

export default function BulkContractorPage() {
  return (
    <HiringFormProvider>
      <BulkContractorContent />
    </HiringFormProvider>
  );
}
