import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useHiringMetadata } from "../../hooks/hiring-form-context";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  DOCUMENT_CATEGORIES,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import type {
  Hire,
  HireImport,
  HireSignatureInput,
  HireDocumentInput,
} from "@/utils/lib/types/hiring.types";
import {
  buildHireSignature,
  type SigningDetails,
} from "../../common/hire-signature";
import { sendHireInvitation } from "../../common/hire-submission";
import type { BulkContractor } from "./bulk-contractors";
import { initialValues } from "./contractor-defaults";

const hasInvitation = (hire: Hire) =>
  ["invited", "onboarding", "pending_review", "active"].includes(hire.status);
const fingerprint = (record: HireImport) =>
  JSON.stringify(
    record.rows.map((row) => [
      row.row,
      Object.entries(row.values).sort(([a], [b]) => a.localeCompare(b)),
    ]),
  );

export function useBulkContractorOnboarding() {
  const metadata = useHiringMetadata();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const importId = params.get("import_id");
  const businessId = useSelector(selectBusinessId) as string;
  const methods = useForm<ContractorFullType>({ defaultValues: initialValues });
  const agreement = useWatch({
    control: methods.control,
    name: "agreement_type",
  });
  const signature = useWatch({
    control: methods.control,
    name: "agreement_signature",
  });
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [record, setRecord] = useState<HireImport | null>(null);
  const [editing, setEditing] = useState<BulkContractor>();
  const [removing, setRemoving] = useState<BulkContractor>();
  const [discardOpen, setDiscardOpen] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [needsRecovery, setNeedsRecovery] = useState(false);
  const [invitedCount, setInvitedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [failedInvites, setFailedInvites] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"confirm" | "uploaded" | "invited">();
  const [agreementFile, setAgreementFile] = useState<File | null>(null);
  const writing = useRef(false);
  const uploadedFile = useRef<File | null>(null);
  const signatureUpload = useRef<{
    source: string;
    value: HireSignatureInput;
  } | null>(null);
  const uploadedDocument = useRef<HireDocumentInput | null>(null);
  const recordId = record?.import_id;

  useEffect(() => {
    if (!importId || !businessId || recordId === importId) return;
    let ignore = false;
    async function load() {
      try {
        const { data } = await hiringService.getImport(importId!, businessId);
        if (ignore) return;
        const saved = data.data.import;
        setLoadError("");
        methods.setValue("agreement_signature", undefined);
        methods.setValue(
          "agreement_type",
          saved.agreement?.type === "rolla_standard"
            ? "standard"
            : saved.agreement?.type === "upload"
              ? "upload"
              : undefined,
        );
        signatureUpload.current = null;
        uploadedDocument.current = null;
        uploadedFile.current = null;
        setAgreementFile(null);
        setFile(null);
        setNeedsRecovery(false);
        setFailedInvites([]);
        setRecord(saved);
        setStep(saved.status === "review" ? 1 : 2);
        if (saved.status === "committed") setDialog("uploaded");
        if (saved.status === "cancelled") {
          setStep(0);
          setError(
            "This import has been discarded. Upload a new CSV to continue.",
          );
        }
      } catch (failure) {
        if (!ignore) setLoadError(getErrorMessage(failure));
      }
    }
    void load();
    return () => {
      ignore = true;
    };
  }, [importId, businessId, recordId, revision, methods]);

  const finish = () => navigate(teamRoutes.onboarding);
  function invalidateSignature() {
    methods.setValue("agreement_signature", undefined);
    signatureUpload.current = null;
  }
  function resetImport() {
    setRecord(null);
    setFile(null);
    uploadedFile.current = null;
    setParams(
      (current) => {
        current.delete("import_id");
        return current;
      },
      { replace: true },
    );
    setStep(0);
    setError("");
    setLoadError("");
    setNeedsRecovery(false);
    setDialog(undefined);
    setEditing(undefined);
    setRemoving(undefined);
    setAgreementFile(null);
    uploadedDocument.current = null;
    invalidateSignature();
    methods.setValue("agreement_type", undefined);
    setInvitedCount(0);
    setSkippedCount(0);
    setFailedInvites([]);
  }
  const back = () => {
    if (writing.current) return;
    if (record?.status === "committed") {
      finish();
      return;
    }
    if (step) setStep(step - 1);
    else if (record?.status === "review") setDiscardOpen(true);
    else navigate(teamRoutes.selectContractor);
  };
  async function downloadTemplate() {
    if (!businessId || downloading) return;
    setDownloading(true);
    setError("");
    try {
      const { data } = await hiringService.getImportTemplate(businessId);
      const url = URL.createObjectURL(
        new Blob([data], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "contractors-template.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setDownloading(false);
    }
  }
  async function next() {
    if (writing.current) return;
    setError("");
    if (step === 1) {
      if (!record?.counts.total || record.counts.errors) {
        setError("Correct the contractor details before continuing.");
        return;
      }
      setStep(2);
      return;
    }
    if (step !== 0) return;
    if (
      record?.status === "review" &&
      (!file || uploadedFile.current === file)
    ) {
      setStep(1);
      return;
    }
    if (!file) {
      setError("Upload a CSV file to continue.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv") || file.size > 1024 * 1024) {
      setError("Upload a CSV file up to 1 MB.");
      return;
    }
    writing.current = true;
    setBusy(true);
    try {
      if (record?.status === "review") {
        await hiringService.cancelImport(record.import_id, businessId);
        setRecord(null);
        setParams(
          (current) => {
            current.delete("import_id");
            return current;
          },
          { replace: true },
        );
      }
      const { data } = await hiringService.createImport(file, businessId);
      const saved = data.data.import;
      uploadedFile.current = file;
      setRecord(saved);
      invalidateSignature();
      setParams(
        (current) => {
          current.set("import_id", saved.import_id);
          return current;
        },
        { replace: true },
      );
      setStep(1);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function saveRow(values: Record<string, string>) {
    if (!record || !editing || writing.current || record.status !== "review")
      throw new Error("This import is not available for editing.");
    writing.current = true;
    setBusy(true);
    try {
      const changes = Object.fromEntries(
        metadata.import_columns
          .filter((column) => values[column.key] !== editing.values[column.key])
          .map((column) => [column.key, values[column.key] ?? ""]),
      );
      if (!Object.keys(changes).length) return editing;
      const { data } = await hiringService.updateImportRow(
        record.import_id,
        editing.row,
        changes,
        businessId,
      );
      const saved = data.data.import;
      setRecord(saved);
      invalidateSignature();
      const updated = saved.rows.find((row) => row.row === editing.row);
      if (!updated)
        throw new Error("This row was removed. Refresh the import.");
      setEditing(updated);
      setError("");
      return updated;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function removeRow() {
    if (!record || !removing || writing.current || record.status !== "review")
      return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const { data } = await hiringService.removeImportRow(
        record.import_id,
        removing.row,
        businessId,
      );
      setRecord(data.data.import);
      invalidateSignature();
      setRemoving(undefined);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function discard() {
    if (!record || writing.current || record.status !== "review") return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      await hiringService.cancelImport(record.import_id, businessId);
      resetImport();
      setDiscardOpen(false);
    } catch (failure) {
      try {
        const { data } = await hiringService.getImport(
          record.import_id,
          businessId,
        );
        if (data.data.import.status === "cancelled") {
          resetImport();
          setDiscardOpen(false);
          return;
        }
      } catch {
        /* Preserve the discard error. */
      }
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function prepareSignature(details: SigningDetails) {
    if (!record || record.status !== "review" || writing.current)
      throw new Error("Wait for the import to finish loading.");
    writing.current = true;
    setBusy(true);
    try {
      signatureUpload.current = {
        source: JSON.stringify(details),
        value: await buildHireSignature(
          details,
          record.import_id,
          businessId,
          false,
          true,
        ),
      };
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  function committed(
    saved: HireImport,
    hires: Hire[] = [],
    invitations?: { sent: number; skipped_draft: number; failed: string[] } | null,
  ) {
    setRecord(saved);
    setNeedsRecovery(false);
    setStep(2);
    setInvitedCount(invitations?.sent ?? hires.filter(hasInvitation).length);
    setSkippedCount(
      invitations?.skipped_draft ??
        hires.filter((hire) => hire.status === "draft").length,
    );
    setFailedInvites(invitations?.failed ?? []);
    setDialog(
      invitations && invitations.failed.length === 0 ? "invited" : "uploaded",
    );
  }
  async function upload(inviteContractors = false) {
    if (!record || writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      // Always read before committing: a previous response may have been lost.
      const { data: freshData } = await hiringService.getImport(
        record.import_id,
        businessId,
      );
      const fresh = freshData.data.import;
      if (fresh.status === "committed") {
        committed(fresh);
        return;
      }
      setRecord(fresh);
      if (fresh.status !== "review")
        throw new Error("This import has been discarded. Upload a new CSV.");
      if (needsRecovery) {
        setNeedsRecovery(false);
        setError(
          "No contractors were created. Review the import, then click Upload Contractors to retry.",
        );
        return;
      }
      if (fresh.counts.errors || !fresh.counts.total) {
        setStep(1);
        throw new Error("Correct the import rows before continuing.");
      }
      if (fingerprint(fresh) !== fingerprint(record)) {
        invalidateSignature();
        setStep(1);
        throw new Error("The import changed. Review the rows and sign again.");
      }
      if (!agreement) throw new Error("Choose an agreement type.");
      let signed: HireSignatureInput | null = null;
      if (agreement === "standard") {
        if (!signature)
          throw new Error(
            "Review and sign the agreement before uploading contractors.",
          );
        signed =
          signatureUpload.current?.source === JSON.stringify(signature)
            ? signatureUpload.current.value
            : await buildHireSignature(
                signature,
                record.import_id,
                businessId,
                false,
                true,
              );
      } else {
        if (!agreementFile)
          throw new Error("Upload your signed contract agreement.");
        if (!uploadedDocument.current)
          uploadedDocument.current = await hiringService.uploadDocument(
            agreementFile,
            DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
            businessId,
          );
      }
      const { data } = await hiringService.commitImport(
        record.import_id,
        {
          agreement: {
            type: agreement === "standard" ? "rolla_standard" : "upload",
            contract_name: methods.getValues("contract_name") || null,
            special_clause:
              agreement === "standard"
                ? methods.getValues("special_clause") || null
                : null,
            document: agreement === "upload" ? uploadedDocument.current : null,
          },
          signature: signed,
          invite: inviteContractors,
        },
        businessId,
      );
      committed(data.data.import, data.data.hires, data.data.invitations);
    } catch (failure) {
      try {
        const { data } = await hiringService.getImport(
          record.import_id,
          businessId,
        );
        const recovered = data.data.import;
        if (recovered.status === "committed") {
          committed(recovered);
          return;
        }
        setRecord(recovered);
        setNeedsRecovery(false);
        if (recovered.counts.errors) setStep(1);
      } catch {
        setNeedsRecovery(true);
      }
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function invite() {
    if (!record || record.status !== "committed" || writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    let sent = 0;
    let skipped = 0;
    const failed: string[] = [];
    try {
      const hireIds = failedInvites.length ? failedInvites : record.hire_ids;
      for (const id of hireIds) {
        try {
          const { data } = await hiringService.getHire(id, businessId);
          const hire = data.data.hire;
          if (hasInvitation(hire)) {
            sent++;
            continue;
          }
          if (
            hire.status === "draft" ||
            hire.status === "cancelled" ||
            hire.status === "terminated"
          ) {
            skipped++;
            continue;
          }
          if (
            hire.status !== "submitted" ||
            hire.required_action !== "finish_and_invite"
          ) {
            failed.push(id);
            continue;
          }
          await sendHireInvitation(id, businessId);
          sent++;
        } catch {
          failed.push(id);
        }
      }
      setInvitedCount((count) => count + sent);
      setSkippedCount((count) => count + skipped);
      setFailedInvites(failed);
      if (failed.length) {
        setError(
          `${sent} invitations sent. ${failed.length} could not be confirmed. Retry checks each hire before sending.`,
        );
        setDialog("uploaded");
      } else setDialog("invited");
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  function selectAgreement(value: "standard" | "upload") {
    if (writing.current || record?.status === "committed") return;
    if (agreement !== value) invalidateSignature();
    if (value === "standard") {
      setAgreementFile(null);
      uploadedDocument.current = null;
    }
    methods.setValue("agreement_type", value, { shouldDirty: true });
    setError("");
  }
  return {
    methods,
    agreement,
    signature,
    step,
    file,
    record,
    rows: record?.rows ?? [],
    editing,
    setEditing,
    removing,
    setRemoving,
    discardOpen,
    setDiscardOpen,
    error,
    setError,
    busy,
    downloading,
    dialog,
    setDialog,
    invitedCount,
    skippedCount,
    failedInvites,
    needsRecovery,
    agreementFile,
    loadingImport: !!importId && recordId !== importId && !loadError,
    loadError,
    retryLoad: () => {
      setLoadError("");
      setRevision((value) => value + 1);
    },
    setFile: (value: File | null) => {
      if (!writing.current) {
        if (!value && record?.status === "review") {
          setDiscardOpen(true);
          return;
        }
        setFile(value);
        setError("");
      }
    },
    changeAgreementFile: (files: FileList | null) => {
      if (!writing.current) {
        setAgreementFile(files?.[0] ?? null);
        uploadedDocument.current = null;
        setError("");
      }
    },
    selectAgreement,
    finish,
    back,
    next,
    upload,
    invite,
    saveRow,
    removeRow,
    discard,
    prepareSignature,
    downloadTemplate,
  };
}
