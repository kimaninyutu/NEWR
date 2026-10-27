import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { State } from "country-state-city";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  DOCUMENT_CATEGORIES,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import {
  contractorErrors,
  readContractors,
  type BulkContractor,
} from "./bulk-contractors";
import { initialValues } from "./contractor-defaults";

export function useBulkContractorOnboarding() {
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId);
  const { showError } = useToast();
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
  const [rows, setRows] = useState<BulkContractor[]>([]);
  const [editing, setEditing] = useState<BulkContractor>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [invitedCount, setInvitedCount] = useState(0);
  const [dialog, setDialog] = useState<"uploaded" | "invited">();
  // Keep successful records across retries so a failed row or invitation cannot duplicate an import.
  const imported = useRef(new Map<string, string>());
  const invited = useRef(new Set<string>());
  const agreementFile = useRef<File | null>(null);
  const uploadedDocument = useRef<
    Awaited<ReturnType<typeof hiringService.uploadDocument>> | undefined
  >(undefined);
  const finish = () => navigate(teamRoutes.onboarding);
  const back = () => {
    if (step) setStep(step - 1);
    else navigate(teamRoutes.selectContractor);
  };
  const next = async () => {
    setError("");
    if (step === 0) {
      if (!file) {
        setError("Upload a CSV file to continue");
        return;
      }
      try {
        if (!rows.length) setRows(readContractors(await file.text()));
        setStep(1);
      } catch (error) {
        setError(getErrorMessage(error));
      }
    } else if (step === 1) {
      if (rows.some((row) => contractorErrors(row, rows).size)) {
        setError("Correct the contractor details before continuing");
        return;
      }
      setStep(2);
    }
  };
  const upload = async () => {
    if (!businessId || busy) return;
    if (agreement === "standard" && !signature) {
      setError("Review and sign the agreement before uploading contractors");
      return;
    }
    if (agreement === "upload" && !agreementFile.current) {
      setError("Upload your contract agreement");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (agreementFile.current && !uploadedDocument.current)
        uploadedDocument.current = await hiringService.uploadDocument(
          agreementFile.current,
          DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
          businessId,
        );
      for (const row of rows) {
        if (imported.current.has(row.id)) continue;
        const response = await hiringService.saveDraft(
          {
            worker_type: "contractor",
            full_name: row.full_name,
            email: row.email,
            phone: row.phone,
            country: row.country,
            state_province:
              State.getStateByCodeAndCountry(row.state ?? "", row.country)
                ?.name ?? row.state,
            documents: uploadedDocument.current
              ? [uploadedDocument.current]
              : [],
          },
          businessId,
        );
        imported.current.set(row.id, response.data.data.hire.hire_id);
      }
      setDialog("uploaded");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const invite = async () => {
    if (!businessId || busy) return;
    setBusy(true);
    try {
      for (const id of imported.current.values()) {
        if (invited.current.has(id)) continue;
        await hiringService.sendInvitation(id, businessId);
        invited.current.add(id);
      }
      setInvitedCount(invited.current.size);
      setDialog("invited");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const changeAgreementFile = (files: FileList | null) => {
    agreementFile.current = files?.[0] ?? null;
    uploadedDocument.current = undefined;
    setError("");
  };
  const selectAgreement = (value: "standard" | "upload") => {
    methods.setValue("agreement_type", value, { shouldDirty: true });
    if (value === "standard") {
      agreementFile.current = null;
      uploadedDocument.current = undefined;
    }
    setError("");
  };
  return {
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
  };
}
