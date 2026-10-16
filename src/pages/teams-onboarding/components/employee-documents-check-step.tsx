import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import Button from "@/components/shared/form/button";
import Textarea from "@/components/shared/form/textarea";
import Modal from "@/components/shared/modal";
import { getErrorMessage } from "@/utils/lib/error-utils";

export interface EmployeeReviewDocument {
  id: string;
  title: string;
  uploadedAt: string;
  contentType?: string | null;
  viewUrl?: string | null;
  downloadUrl?: string | null;
  status?: "pending" | "approved" | "rejected";
}

interface EmployeeDocumentsCheckStepProps {
  employeeName: string;
  documents: EmployeeReviewDocument[];
  onApprove?: (documentId: string) => Promise<void>;
  onReject?: (documentId: string, reason: string) => Promise<void>;
  onActivate?: () => void;
}

function DocumentIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 3h7l4 4v13a1 1 0 0 1-1 1H9a2 2 0 0 1-2-2V7M15 3v5h5M10 12H3m0 0 3-3m-3 3 3 3M11 16h5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3v12m0 0 5-5m-5 5-5-5M4 17v4h16v-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m5 12 4 4L19 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function documentMetadata(document: EmployeeReviewDocument) {
  const date = parseISO(document.uploadedAt);
  const uploaded = isValid(date)
    ? `Uploaded: ${format(date, "MMMM d, yyyy")}`
    : "";
  const type =
    document.contentType === "application/pdf"
      ? "PDF Document"
      : document.contentType === "image/jpeg"
        ? "JPG Document"
        : document.contentType === "image/png"
          ? "PNG Document"
          : "Document";
  return [uploaded, type].filter(Boolean).join(" · ");
}

export function EmployeeDocumentsCheckStep({
  employeeName,
  documents,
  onApprove,
  onReject,
  onActivate,
}: EmployeeDocumentsCheckStepProps) {
  const [dialog, setDialog] = useState<{
    type: "approve" | "reject";
    document: EmployeeReviewDocument;
  } | null>(null);
  const [showApproved, setShowApproved] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const statusOf = (document: EmployeeReviewDocument) => document.status ?? "pending";
  const allApproved =
    documents.length > 0 &&
    documents.every((document) => statusOf(document) === "approved");
  const hasRejected = documents.some(
    (document) => statusOf(document) === "rejected",
  );

  const closeDialog = () => {
    if (busy) return;
    setDialog(null);
    setError("");
    setReason("");
  };

  const confirmDecision = async () => {
    if (!dialog || busy) return;
    if (dialog.type === "approve" && !onApprove) return;
    if (dialog.type === "reject" && !onReject) return;
    if (dialog.type === "reject" && !reason.trim()) {
      setError("Enter a reason for rejection");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (dialog.type === "approve" && onApprove) await onApprove(dialog.document.id);
      else if (onReject) await onReject(dialog.document.id, reason.trim());
      if (dialog.type === "approve") {
        setShowApproved(true);
      }
      setDialog(null);
      setReason("");
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  const openDialog = (
    type: "approve" | "reject",
    document: EmployeeReviewDocument,
  ) => {
    setError("");
    setReason("");
    setDialog({ type, document });
  };

  const finishApproval = () => {
    setShowApproved(false);
  };

  return (
    <section
      aria-labelledby="employee-document-check-title"
      className="mx-auto w-full max-w-3xl"
    >
      <header className="mb-10 text-center">
        <h1
          id="employee-document-check-title"
          className="text-xl font-semibold text-[#1D1A27]"
        >
          Documents Check
        </h1>
        <p className="mx-auto mt-3 max-w-[480px] text-left text-sm leading-5 text-[#514A68]">
          Review and verify the required onboarding documents for {employeeName}
          . Ensure all files are complete and compliant before proceeding.
        </p>
      </header>

      <div className="space-y-6">
        {documents.map((document) => {
          const status = statusOf(document);
          const linkClass =
            "flex h-8 w-9 items-center justify-center rounded-[3px] border border-[#DFDFEA] text-[#514A68] hover:bg-[#F7F8FF] focus-visible:outline-2 focus-visible:outline-[#3C329D]";
          return (
            <article
              key={document.id}
              aria-label={document.title}
              className="flex min-h-[76px] flex-wrap items-center justify-between gap-4 rounded-md border border-[#EEEEF4] bg-white p-4"
            >
              <div className="flex min-w-0 basis-full items-center gap-3 sm:flex-1 sm:basis-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#EEEEF4] text-[#8B83A4]">
                  <DocumentIcon />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-[#1D1A27] [overflow-wrap:anywhere]">
                    {document.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#8B83A4]">
                    {documentMetadata(document)}
                  </p>
                </div>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                {document.viewUrl ? (
                  <a
                    href={document.viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${document.title}`}
                    className={linkClass}
                  >
                    <EyeIcon />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label={`View ${document.title}`}
                    className={`${linkClass} disabled:opacity-40`}
                  >
                    <EyeIcon />
                  </button>
                )}
                {document.downloadUrl ? (
                  <a
                    href={document.downloadUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Download ${document.title}`}
                    className={linkClass}
                  >
                    <DownloadIcon />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label={`Download ${document.title}`}
                    className={`${linkClass} disabled:opacity-40`}
                  >
                    <DownloadIcon />
                  </button>
                )}
                {status === "pending" ? (
                  <>
                    <Button
                      size="SMALL"
                      variant="SECONDARY"
                      className="h-8 px-3 py-0 text-xs"
                      onClick={() => openDialog("approve", document)}
                      disabled={!onApprove}
                    >
                      Approve
                    </Button>
                    <Button
                      size="SMALL"
                      variant="SECONDARY"
                      className="h-8 bg-[#F04C4C] px-3 py-0 text-xs text-white hover:bg-[#D93D3D]"
                      onClick={() => openDialog("reject", document)}
                      disabled={!onReject}
                    >
                      Reject
                    </Button>
                  </>
                ) : (
                  <span
                    role="img"
                    aria-label={`${document.title} ${status}`}
                    className={`ml-1 flex h-8 w-8 items-center justify-center rounded-full text-white ${status === "approved" ? "bg-[#00CC00]" : "bg-[#F04C4C]"}`}
                  >
                    {status === "approved" ? (
                      <CheckIcon />
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="m4 4 8 8M12 4l-8 8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </span>
                )}
              </div>
            </article>
          );
        })}
        {!documents.length && (
          <div className="rounded border border-[#EEEEF4] bg-white p-6 text-center text-sm text-[#8B83A4]">
            No documents uploaded yet.
          </div>
        )}
      </div>

      {allApproved && (
        <div className="mt-12 flex justify-center">
          <Button
            size="SMALL"
            className="min-w-[210px] text-xs"
            onClick={onActivate}
            disabled={!onActivate}
          >
            Activate Contract
          </Button>
        </div>
      )}
      {hasRejected && (
        <p
          role="status"
          className="mx-auto mt-10 flex w-fit items-center justify-center gap-2 rounded-sm bg-[#FFF5E5] px-6 py-3 text-center text-xs text-[#A8793F]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m8 2 6 11H2L8 2Z"
              stroke="currentColor"
              strokeLinejoin="round"
            />
            <path
              d="M8 6v3m0 2v.5"
              stroke="currentColor"
              strokeLinecap="round"
            />
          </svg>
          Note: Waiting for employee to re-upload rejected documents
        </p>
      )}

      <Modal
        isOpen={!!dialog}
        onClose={closeDialog}
        className="max-w-[370px] rounded-[3px] p-6 shadow-none"
        overlayClassName="bg-black/20 backdrop-blur-none"
        closeOnOutsideClick={!busy}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="document-decision-title"
        >
          <h2
            id="document-decision-title"
            className="text-base font-semibold text-[#1D1A27]"
          >
            {dialog?.type === "reject"
              ? "Reject Document"
              : "Approve Documents"}
          </h2>
          <p className="mt-8 text-sm leading-5 text-[#514A68]">
            {dialog?.type === "reject"
              ? "Are you sure you want to reject this document? This will prompt the employee to reupload the document"
              : "Are you sure you want to approve this document? The employee will get a notice once the documents are approved"}
          </p>
          {dialog?.type === "reject" && (
            <div className="mt-8">
              <Textarea
                name="document_rejection_reason"
                label="Reason for rejection"
                optional
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
                placeholder="John Smith"
                className="min-h-[116px] resize-none rounded-[3px] bg-white"
                labelClassName="font-normal normal-case"
                errorMessage={error}
              />
            </div>
          )}
          {error && dialog?.type !== "reject" && (
            <p role="alert" className="mt-3 text-xs text-[#F04C4C]">
              {error}
            </p>
          )}
          <div className="mt-8 flex gap-8">
            <Button
              color="WHITE"
              size="SMALL"
              className="h-9 min-w-0 flex-1 px-2 py-0 text-xs"
              onClick={closeDialog}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              size="SMALL"
              variant="SECONDARY"
              className={`h-9 min-w-0 flex-1 px-2 py-0 text-xs ${dialog?.type === "reject" ? "bg-[#F04C4C] text-white" : ""}`}
              onClick={() => void confirmDecision()}
              disabled={busy || (dialog?.type === "approve" ? !onApprove : !onReject)}
            >
              {busy
                ? "Saving..."
                : dialog?.type === "reject"
                  ? "Reject"
                  : "Approve"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showApproved}
        onClose={finishApproval}
        className="max-w-[370px] rounded-[3px] p-6 shadow-none"
        overlayClassName="bg-black/20 backdrop-blur-none"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="documents-approved-title"
        >
          <h2
            id="documents-approved-title"
            className="text-base font-semibold text-[#1D1A27]"
          >
            Documents Approved
          </h2>
          <div className="my-8 flex justify-center">
            <div className="flex h-36 w-36 items-center justify-center rounded-full border border-[#F1F8F4]">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#E9F7F0]">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E3F7ED]">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#69F0AE] text-white">
                    <CheckIcon />
                  </span>
                </div>
              </div>
            </div>
          </div>
          <Button
            size="SMALL"
            className="h-9 w-full py-0 text-xs"
            onClick={finishApproval}
          >
            Done
          </Button>
        </div>
      </Modal>
    </section>
  );
}
