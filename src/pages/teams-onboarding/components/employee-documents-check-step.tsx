import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import Button from "@/components/shared/form/button";
import Textarea from "@/components/shared/form/textarea";
import Modal from "@/components/shared/modal";
import {
  CheckIcon,
  CloseIcon,
  DocumentIcon,
  DownloadDocsIcon,
  EyeDocumentIcon,
} from "@/components/shared/icons";
import { getErrorMessage } from "@/utils/lib/error-utils";

export interface EmployeeReviewDocument {
  id: string;
  title: string;
  uploadedAt: string;
  contentType?: string | null;
  viewUrl?: string | null;
  downloadUrl?: string | null;
  status?: "pending" | "approved" | "rejected";
  reviewNote?: string | null;
}

interface EmployeeDocumentsCheckStepProps {
  employeeName: string;
  documents: EmployeeReviewDocument[];
  onApprove?: (documentId: string) => Promise<void>;
  onReject?: (documentId: string, reason: string) => Promise<void>;
  onActivate?: () => void;
  canActivate?: boolean;
  isSubmitting?: boolean;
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
  canActivate = false,
  isSubmitting = false,
}: EmployeeDocumentsCheckStepProps) {
  const [dialog, setDialog] = useState<{
    type: "approve" | "reject";
    document: EmployeeReviewDocument;
  } | null>(null);
  const [showApproved, setShowApproved] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const statusOf = (document: EmployeeReviewDocument) =>
    document.status ?? "pending";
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
      if (dialog.type === "approve" && onApprove)
        await onApprove(dialog.document.id);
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
                  <h2 className="text-sm font-semibold text-[#1D1A27] [overflow-wrap:anywhere]">
                    {document.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#514A68]">
                    {documentMetadata(document)}
                  </p>
                  {document.reviewNote && (
                    <p className="mt-2 body-xs text-(--color-text-error)">
                      {document.reviewNote}
                    </p>
                  )}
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
                    <EyeDocumentIcon />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label={`View ${document.title}`}
                    className={`${linkClass} disabled:opacity-40`}
                  >
                    <EyeDocumentIcon />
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
                    <DownloadDocsIcon />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label={`Download ${document.title}`}
                    className={`${linkClass} disabled:opacity-40`}
                  >
                    <DownloadDocsIcon />
                  </button>
                )}
                {status === "pending" ? (
                  <>
                    <Button
                      size="SMALL"
                      variant="SECONDARY"
                      className="h-8 px-3 py-0 text-xs"
                      onClick={() => openDialog("approve", document)}
                      disabled={!onApprove || isSubmitting}
                    >
                      Approve
                    </Button>
                    <Button
                      size="SMALL"
                      variant="SECONDARY"
                      className="h-8 bg-[#F04C4C] px-3 py-0 text-xs text-white hover:bg-[#D93D3D]"
                      onClick={() => openDialog("reject", document)}
                      disabled={!onReject || isSubmitting}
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
                      <CloseIcon color="#FFFFFF" />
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

      {canActivate && (
        <div className="mt-12 flex justify-center">
          <Button
            size="SMALL"
            className="min-w-[210px] text-xs"
            onClick={onActivate}
            disabled={!onActivate || isSubmitting}
          >
            Activate Contract
          </Button>
        </div>
      )}
      {hasRejected && (
        <p
          role="status"
          className="mx-auto mt-10 flex w-full max-w-[686px] items-center justify-center gap-2 rounded-sm bg-[#FFF4E3] px-6 py-3 text-center text-xs text-[#514A68]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 23 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.2634 7.50414V11.5041M11.2634 15.5041H11.2734M9.87875 2.39586L1.65386 16.6025C1.19765 17.3905 0.969552 17.7845 1.00326 18.1078C1.03267 18.3899 1.18044 18.6462 1.4098 18.8129C1.67276 19.0041 2.12802 19.0041 3.03854 19.0041H19.4883C20.3988 19.0041 20.8541 19.0041 21.1171 18.8129C21.3464 18.6462 21.4942 18.3899 21.5236 18.1078C21.5573 17.7845 21.3292 17.3905 20.873 16.6025L12.6481 2.39586C12.1935 1.61069 11.9663 1.21811 11.6697 1.08626C11.4111 0.971247 11.1158 0.971247 10.8571 1.08626C10.5606 1.21811 10.3333 1.6107 9.87875 2.39586Z"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke="#DA6D1F"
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
                maxLength={1000}
                label="Reason for rejection"
                optional
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
                placeholder="Enter rejection message"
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
              className={`h-9 min-w-0 px-2 py-0 text-xs flex-1 ${dialog?.type === "reject" ? "bg-[#F04C4C] text-white" : ""}`}
              onClick={() => void confirmDecision()}
              disabled={
                busy || (dialog?.type === "approve" ? !onApprove : !onReject)
              }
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
