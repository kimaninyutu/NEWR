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
import HirePdfPreview from "../../common/hire-pdf-preview";
import { useEffect, useState } from "react";
import { scrollToTop } from "@/utils/utils";
import LocalFilePreview from "@/components/shared/local-file-preview";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useBulkContractorOnboarding } from "./use-bulk-contractor-onboarding";
import HiringFormProvider from "../../common/hiring-form-provider";
import { useHiringMetadata } from "../../hooks/hiring-form-context";

const steps = [
  { label: "Upload" },
  { label: "Review" },
  { label: "Agreement" },
];
const titles = ["Import Contractors", "Review", "Agreement"];
const descriptions = [
  "Upload a CSV file containing your contractors' details",
  "Verify that all contractor information has been imported without errors",
  "Ensure compliance by uploading contractor agreements, and other required documents.",
];

function BulkContractorContent() {
  const metadata = useHiringMetadata();
  const businessId = useSelector(selectBusinessId) as string;
  const [preview, setPreview] = useState(false);
  const [previewUpload, setPreviewUpload] = useState(false);
  const {
    methods,
    agreement,
    signature,
    step,
    goToStep,
    file,
    setFile,
    rows,
    record,
    editing,
    setEditing,
    error,
    setError,
    busy,
    dialog,
    setDialog,
    invitedCount,
    agreementFile,
    changeAgreementFile,
    selectAgreement,
    finish,
    back,
    next,
    upload,
    confirmUpload,
    invite,
    removing,
    setRemoving,
    removeRow,
    saveRow,
    discardOpen,
    setDiscardOpen,
    discard,
    prepareSignature,
    downloadTemplate,
    downloading,
    loadingImport,
    loadError,
    retryLoad,
    needsRecovery,
    skippedCount,
    failedInvites,
    inviteUnavailable,
  } = useBulkContractorOnboarding();
  // Each step (and the "uploaded" screen) starts at the top of the page, as
  // in the single-contractor flow; the hook moves between steps in many places.
  const recordStatus = record?.status;
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [step, recordStatus]);
  if (loadingImport)
    return (
      <div role="status" className="mx-auto max-w-3xl space-y-3 p-8">
        <span className="sr-only">Loading import</span>
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded bg-(--color-secondary)"
          />
        ))}
      </div>
    );
  if (loadError)
    return (
      <div role="alert" className="space-y-4 p-8">
        <p>{loadError}</p>
        <Button onClick={retryLoad}>Try again</Button>
        <Button color="WHITE" onClick={finish}>
          Back to Onboarding
        </Button>
      </div>
    );
  return (
    <FormProvider {...methods}>
      <div className="min-h-screen px-6 py-6 body-sm text-(--color-text-body)">
        <HireWizardProgress
          steps={steps}
          activeStep={step}
          onBack={back}
          onStepClick={record?.status === "committed" ? undefined : goToStep}
          variant="contractor-updated"
        />
        <header className="mx-auto mb-12 max-w-[430px] text-center">
          <h1 className="h6 text-(--color-text-heading)">{titles[step]}</h1>
          <p className="mt-4 body-sm text-(--color-text-caption)">
            {descriptions[step]}
          </p>
        </header>
        {/* QA: discard sits at the top. Step 1 shows it beside the row
            counts, so the other steps show it here. */}
        {record?.status === "review" && step !== 1 && (
          <div className="-mt-4 mb-6 text-center">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError("");
                setDiscardOpen(true);
              }}
              className="body-md-semibold text-(--color-text-error)"
            >
              Discard Import
            </button>
          </div>
        )}
        {step === 0 && (
          <div className="mx-auto max-w-[584px]">
            <BulkContractorUpload
              file={file}
              onChange={setFile}
              uploadedFileName={
                record?.status === "review" ? record.file_name : undefined
              }
              onDownloadTemplate={() => void downloadTemplate()}
              downloading={downloading}
              disabled={busy}
              error={error}
            />
          </div>
        )}
        {step === 1 && (
          <div className="mx-auto max-w-[1100px]">
            <div className="flex items-center justify-between mb-4">

              {record && (
                <p className="body-sm">
                  {record.counts.total} contractors · {record.counts.ready} ready
                  · {record.counts.errors} with errors
                </p>
              )}
              {record?.status === "review" && (
                <div className="text-center">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setError("");
                      setDiscardOpen(true);
                    }}
                    className="body-md-semibold text-(--color-text-error) "
                  >
                    Discard Import
                  </button>
                </div>
              )}
            </div>
            <BulkContractorReview
              rows={rows}
              onEdit={setEditing}
              onRemove={(row) => {
                setError("");
                setRemoving(row);
              }}
              disabled={busy}
            />
            {record && record.counts.ready_to_invite < record.counts.total && (
              <p className="mt-4 body-xs text-(--color-text-caption)">
                Contractors with incomplete details will need to be completed
                before they can be invited.
              </p>
            )}
          </div>
        )}
        {step === 2 && record?.status !== "committed" && (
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
                  <p className="mt-2 body-xs text-(--color-text-caption)">
                    Agreement previews are available after the contractors are
                    uploaded.
                  </p>
                </div>
              )}
              {agreement === "upload" && agreementFile && (
                <div className="flex items-center justify-between gap-4 rounded bg-(--color-secondary) p-4">
                  <div>
                    <p className="body-sm-medium">{agreementFile.name}</p>
                    <p className="body-xs text-(--color-text-caption)">
                      {(agreementFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewUpload(true)}
                      className="rounded-[3px] border border-[#000000] bg-[#EEEEF4] px-2 py-1 body-xs-medium text-[#363146]"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label="Remove agreement"
                      className="text-red-500 disabled:opacity-50"
                      onClick={() => changeAgreementFile(null)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
              {agreement === "upload" && !agreementFile && (
                <FileInput
                  disabled={busy}
                  name="bulk_agreement"
                  label="Contract Agreement"
                  accept={metadata.uploads.accepted_mime_types.join(",")}
                  acceptedMimeTypes={metadata.uploads.accepted_mime_types}
                  maxSizeBytes={metadata.uploads.max_size_bytes}
                  onChange={changeAgreementFile}
                />
              )}
            </section>
            {agreement === "standard" && (
              <div className="mx-auto mt-6 max-w-[620px]">
                <AgreementSigning
                  onSign={prepareSignature}
                  disabled={busy}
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
        {record?.status === "committed" && (
          <section className="mx-auto max-w-[584px] space-y-5 bg-white p-6">
            <h2 className="body-lg-semibold">Contractors Uploaded</h2>
            <p>{record.hire_ids.length} contractors created.</p>
            {skippedCount > 0 && (
              <p>
                {skippedCount} need finishing on the Onboarding board before
                they can be invited.
              </p>
            )}
            <p>
              Send invitations to everyone who is ready. Anyone already invited
              won't get a second email.
            </p>
            <div className="flex flex-wrap gap-4">
              {!inviteUnavailable && (
                <Button disabled={busy} onClick={() => void invite()}>
                  {busy ? "Sending…" : "Send Invitations"}
                </Button>
              )}
              <Button color="WHITE" disabled={busy} onClick={finish}>
                Open Onboarding
              </Button>
              {record.hire_ids.length > 0 && (
                <Button color="WHITE" onClick={() => setPreview(true)}>
                  Preview First Agreement
                </Button>
              )}
            </div>
          </section>
        )}
        {step !== 0 && error && (
          <p
            role="alert"
            className="mx-auto mt-4 max-w-[584px] body-xs text-(--color-text-error)"
          >
            {error}
          </p>
        )}
        {record?.status !== "committed" &&
          (step < 2 || agreement || needsRecovery) && (
            <Button
              className="mx-auto mt-12"
              disabled={busy}
              onClick={step === 2 ? confirmUpload : next}
            >
              {busy
                ? "Please wait…"
                : step === 2
                  ? needsRecovery
                    ? "Check Import Status"
                    : "Upload Contractors"
                  : "Continue"}
            </Button>
          )}
        {editing && (
          <BulkContractorEditor
            key={editing.row}
            row={editing}
            onClose={() => setEditing(undefined)}
            onSave={saveRow}
          />
        )}
        {dialog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={
              dialog === "uploaded"
                ? "Contractors Uploaded"
                : dialog === "confirm"
                  ? "Confirm Contractor Upload"
                  : "Onboarding Invite Sent"
            }
          >
            {dialog === "confirm" ? (
              <div className="w-full max-w-lg space-y-5 rounded-lg bg-white p-6 shadow-xl">
                <h2 className="body-lg-semibold">Import Contractors</h2>
                <p>Would you like to send onboarding invitations now?</p>
                {error && (
                  <p role="alert" className="body-xs text-(--color-text-error)">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap  gap-3">
                  <Button
                    color="WHITE"
                    disabled={busy}
                    onClick={() => setDialog(undefined)}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="WHITE"
                    disabled={busy}
                    onClick={() => void upload(false)}
                  >
                    Upload, send later
                  </Button>
                  <Button disabled={busy} onClick={() => void upload(true)}>
                    Upload and invite
                  </Button>
                </div>
              </div>
            ) : dialog === "uploaded" ? (
              <SuccessModal
                isOpen
                className="w-full rounded-lg bg-white shadow-xl"
                title="Contractors Uploaded"
                message={
                  error ||
                  (failedInvites.length
                    ? `${invitedCount} invited, ${skippedCount} need finishing, and ${failedInvites.length} failed.`
                    : `No invitations were sent. ${skippedCount} contractors need finishing before they can be invited.`)
                }
                buttonText={
                  failedInvites.length ? "Retry Invitations" : "Open Onboarding"
                }
                busy={busy}
                onClose={failedInvites.length ? () => void invite() : finish}
                secondaryAction={
                  failedInvites.length
                    ? { label: "Open Onboarding", onClick: finish }
                    : undefined
                }
              />
            ) : dialog === "invited" ? (
              <SuccessModal
                isOpen
                className="w-full rounded-lg bg-white shadow-xl"
                title={
                  invitedCount
                    ? "Onboarding Invite Sent"
                    : "Contractors Uploaded"
                }
                message={`${invitedCount} contractors invited.${skippedCount ? ` ${skippedCount} need finishing on the Onboarding board.` : ""}`}
                onClose={finish}
              />
            ) : null}
          </div>
        )}
        <Modal
          isOpen={!!removing}
          onClose={() => {
            if (!busy) setRemoving(undefined);
          }}
          closeOnOutsideClick={!busy}
          className="max-w-[400px] p-6"
        >
          <h2 className="body-lg-semibold">Remove contractor</h2>
          <p className="my-5 body-sm">
            Remove {removing?.values.full_name || `row ${removing?.row}`} from
            this import?
          </p>
          {error && (
            <p role="alert" className="body-xs text-(--color-text-error)">
              {error}
            </p>
          )}
          <div className="mt-6 flex gap-6">
            <Button
              color="WHITE"
              disabled={busy}
              onClick={() => setRemoving(undefined)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              disabled={busy}
              onClick={() => void removeRow()}
              className="flex-1"
            >
              {busy ? "Removing…" : "Remove"}
            </Button>
          </div>
        </Modal>
        <Modal
          isOpen={discardOpen}
          onClose={() => {
            if (!busy) setDiscardOpen(false);
          }}
          closeOnOutsideClick={!busy}
          className="max-w-[400px] p-6"
        >
          <h2 className="body-lg-semibold">Discard import</h2>
          <p className="my-5 body-sm">
            Discard this CSV import and its row corrections?
          </p>
          {error && (
            <p role="alert" className="body-xs text-(--color-text-error)">
              {error}
            </p>
          )}
          <div className="mt-6 grid w-full grid-cols-2 gap-6">
            <Button
              color="WHITE"
              disabled={busy}
              onClick={() => setDiscardOpen(false)}
              className="min-w-0 px-4 whitespace-nowrap"
            >
              Keep Import
            </Button>
            <Button
              disabled={busy}
              onClick={() => void discard()}
              className="min-w-0 px-4 whitespace-nowrap"
            >
              {busy ? "Discarding…" : "Discard"}
            </Button>
          </div>
        </Modal>
        {previewUpload && agreementFile && (
          <LocalFilePreview
            file={agreementFile}
            onClose={() => setPreviewUpload(false)}
          />
        )}
        {preview && record?.hire_ids[0] && (
          <HirePdfPreview
            hireId={record.hire_ids[0]}
            businessId={businessId}
            kind={record.agreement?.type === "upload" ? "upload" : "agreement"}
            onClose={() => setPreview(false)}
          />
        )}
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
