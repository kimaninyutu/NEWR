import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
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
  CommitHireImportResult,
  Hire,
  HireImport,
  HireImportInvitations,
  HireImportSkippedRow,
  HireSignatureInput,
  HireDocumentInput,
} from "@/utils/lib/types/hiring.types";
import {
  buildHireSignature,
  type SigningDetails,
} from "../../common/hire-signature";
import {
  importBlockedMessage,
  readExcludedRows,
  writeExcludedRows,
  type BulkContractor,
} from "./bulk-contractors";
import { initialValues } from "./contractor-defaults";
import { getInvitationDialog, getInvitationOutcome } from "./import-invitations";

// Excluded rows deleted at once when committing; there's no batch endpoint.
const DELETE_BATCH = 5;

// `skip` leaves out excluded rows, which are deleted just before the commit.
const fingerprint = (record: HireImport, skip: number[] = []) =>
  JSON.stringify(
    record.rows.filter((row) => !skip.includes(row.row)).map((row) => [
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
  // Opens the editor on just the fields with problems.
  const [fixing, setFixing] = useState(false);
  const [excludedState, setExcludedState] = useState<{
    id?: string;
    rows: number[];
  }>({ rows: [] });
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
  // Rows the commit left out, only known from the commit response itself.
  const [skippedRows, setSkippedRows] = useState<HireImportSkippedRow[]>([]);
  const [inviteUnavailable, setInviteUnavailable] = useState(false);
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
  // Rows the admin left out. Only rows still in the import count.
  const excludedRows = useMemo(() => {
    if (!record || record.status !== "review") return [];
    const saved =
      excludedState.id === record.import_id
        ? excludedState.rows
        : readExcludedRows(record.import_id);
    return saved.filter((row) => record.rows.some((item) => item.row === row));
  }, [record, excludedState]);
  const includedRows = (record?.rows ?? []).filter(
    (row) => !excludedRows.includes(row.row),
  );
  const rowsToFix = includedRows.filter((row) => row.status === "has_error");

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
        setInviteUnavailable(false);
        setRecord(saved);
        setStep(saved.status === "review" ? 1 : 2);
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
    setAgreementFile(null);
    uploadedDocument.current = null;
    invalidateSignature();
    methods.setValue("agreement_type", undefined);
    setInvitedCount(0);
    setSkippedCount(0);
    setFailedInvites([]);
    setInviteUnavailable(false);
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
  // Jump back to a step already passed (from the progress knobs). Forward
  // jumps go through next(), which validates the import on the way.
  const goToStep = (index: number) => {
    if (writing.current || record?.status === "committed") return;
    if (index < 0 || index >= step) return;
    setError("");
    setStep(index);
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
      if (!includedRows.length) {
        setError("Include at least one contractor to continue.");
        return;
      }
      if (rowsToFix.length) {
        setError("Fix or exclude the rows with problems before continuing.");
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
        writeExcludedRows(record.import_id, []);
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
  // Excluding only marks rows; they are deleted from the import right before
  // the commit, so they can be restored until then.
  function setExcluded(rows: number[]) {
    if (!record || writing.current || record.status !== "review") return;
    const unique = [...new Set(rows)];
    writeExcludedRows(record.import_id, unique);
    setExcludedState({ id: record.import_id, rows: unique });
    invalidateSignature();
    setError("");
  }
  const excludeRows = (rows: number[]) =>
    setExcluded([...excludedRows, ...rows]);
  const restoreRows = (rows: number[]) =>
    setExcluded(excludedRows.filter((row) => !rows.includes(row)));
  // "Continue with N rows": leave out every row that still has a problem.
  function continueWithReady() {
    if (writing.current || step !== 1) return;
    if (includedRows.length === rowsToFix.length) {
      setError("No rows are ready yet. Fix at least one row to continue.");
      return;
    }
    excludeRows(rowsToFix.map((row) => row.row));
    setStep(2);
  }
  function openEditor(row: BulkContractor, fix = false) {
    setError("");
    setFixing(fix);
    setEditing(row);
  }
  async function discard() {
    if (!record || writing.current || record.status !== "review") return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      await hiringService.cancelImport(record.import_id, businessId);
      writeExcludedRows(record.import_id, []);
      resetImport();
      setDiscardOpen(false);
    } catch (failure) {
      try {
        const { data } = await hiringService.getImport(
          record.import_id,
          businessId,
        );
        if (data.data.import.status === "cancelled") {
          writeExcludedRows(record.import_id, []);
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
  function applyInvitations(
    invitations: HireImportInvitations | null,
    hires: Hire[] = [],
  ) {
    const outcome = getInvitationOutcome(invitations, hires);
    setInvitedCount(outcome.invited);
    setSkippedCount(outcome.needsFinishing);
    setFailedInvites(outcome.failed);
    return outcome;
  }
  // `result` is the commit response; an import found already committed on a
  // read has none.
  function committed(
    saved: HireImport,
    result?: CommitHireImportResult,
    inviteRequested = false,
  ) {
    writeExcludedRows(saved.import_id, []);
    setRecord(saved);
    setNeedsRecovery(false);
    setStep(2);
    setSkippedRows(result?.skipped ?? []);
    const outcome = applyInvitations(
      result?.invitations ?? null,
      result?.hires,
    );
    // "Send later" lands on the uploaded section without asking again.
    setDialog(inviteRequested ? getInvitationDialog(outcome) : undefined);
  }
  function confirmUpload() {
    if (needsRecovery) {
      void upload();
      return;
    }
    if (agreement === "standard" && !signature) {
      setError("Review and sign the agreement before uploading contractors.");
      return;
    }
    if (agreement === "upload" && !agreementFile) {
      setError("Upload your signed contract agreement.");
      return;
    }
    setError("");
    setDialog("confirm");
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
      let fresh = freshData.data.import;
      if (fresh.status === "committed") {
        committed(fresh);
        return;
      }
      setRecord(fresh);
      if (fresh.status !== "review")
        throw new Error("This import has been discarded. Upload a new CSV.");
      if (needsRecovery) {
        setNeedsRecovery(false);
        setDialog(undefined);
        setError(
          "No contractors were created. Review the import, then click Upload Contractors to retry.",
        );
        return;
      }
      // Drop the excluded rows now; until here they could be restored. A few
      // at a time, then one read so the screen matches the server even if
      // some deletes failed. A retry only deletes the rows still there.
      const leftOut = excludedRows.filter((row) =>
        fresh.rows.some((item) => item.row === row),
      );
      if (leftOut.length) {
        let failed = false;
        for (let i = 0; i < leftOut.length && !failed; i += DELETE_BATCH) {
          const results = await Promise.allSettled(
            leftOut
              .slice(i, i + DELETE_BATCH)
              .map((row) =>
                hiringService.removeImportRow(record.import_id, row, businessId),
              ),
          );
          failed = results.some((result) => result.status === "rejected");
        }
        const { data } = await hiringService.getImport(
          record.import_id,
          businessId,
        );
        fresh = data.data.import;
        setRecord(fresh);
        if (failed)
          throw new Error(
            "Some excluded rows couldn't be removed, so no contractors were uploaded. Please try again.",
          );
      }
      if (fresh.counts.errors || !fresh.counts.total) {
        setStep(1);
        throw new Error(
          fresh.counts.total
            ? importBlockedMessage(fresh.rows, metadata)
            : "Include at least one contractor to continue.",
        );
      }
      if (fingerprint(fresh) !== fingerprint(record, excludedRows)) {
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
      committed(data.data.import, data.data, inviteContractors);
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
        if (
          recovered.rows.some(
            (row) =>
              row.status === "has_error" && !excludedRows.includes(row.row),
          )
        )
          setStep(1);
      } catch {
        setNeedsRecovery(true);
      }
      setDialog(undefined);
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
    try {
      const { data } = await hiringService.inviteImport(
        record.import_id,
        businessId,
      );
      setRecord(data.data.import);
      const outcome = applyInvitations(data.data.invitations, data.data.hires);
      setDialog(getInvitationDialog(outcome) ?? "invited");
    } catch (failure) {
      const status = axios.isAxiosError(failure)
        ? failure.response?.status
        : undefined;
      let message = getErrorMessage(failure);
      if (status === 404) {
        setInviteUnavailable(true);
        setDialog(undefined);
      }
      if (status === 409) {
        setDialog(undefined);
        try {
          const { data } = await hiringService.getImport(
            record.import_id,
            businessId,
          );
          const fresh = data.data.import;
          setRecord(fresh);
          if (fresh.status === "review") setStep(1);
          if (fresh.status === "cancelled") {
            setStep(0);
            message =
              "This import has been discarded. Upload a new CSV to continue.";
          }
        } catch {
          /* Keep the invite error. */
        }
      }
      // A 429 or lost response keeps Retry: nothing is sent twice.
      setError(message);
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
    goToStep,
    file,
    record,
    rows: record?.rows ?? [],
    editing,
    fixing,
    openEditor,
    closeEditor: () => setEditing(undefined),
    excludedRows,
    includedRows,
    rowsToFix,
    excludeRows,
    restoreRows,
    continueWithReady,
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
    skippedRows,
    inviteUnavailable,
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
    confirmUpload,
    invite,
    saveRow,
    discard,
    prepareSignature,
    downloadTemplate,
  };
}
