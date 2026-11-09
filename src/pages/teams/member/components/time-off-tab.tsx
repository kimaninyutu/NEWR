import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { useSelector } from "react-redux";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type {
  Hire,
  HireLeaveData,
  HireLeaveRequest,
} from "@/utils/lib/types/hiring.types";
import { useHiringMetadata } from "../../hooks/hiring-form-context";
import { Table, type Column } from "@/components/shared/table";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";
import Textarea from "@/components/shared/form/textarea";
import {
  DocumentIcon,
  DownloadDocsIcon,
  EyeDocumentIcon,
  UmbrellaIcon,
} from "@/components/shared/icons";
import { formatFileSize, humanizeKey } from "@/utils/utils";

export const TimeOffTab = ({ hire }: { hire: Hire }) => {
  const businessId = useSelector(selectBusinessId) as string;
  const metadata = useHiringMetadata();
  const [revision, setRevision] = useState(0);
  const key = `${businessId}:${hire.hire_id}:${revision}`;
  const [result, setResult] = useState<{
    key: string;
    data?: HireLeaveData;
    error?: string;
  }>();
  const [selected, setSelected] = useState<{
    request: HireLeaveRequest;
    decision: "approved" | "rejected";
  } | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const writing = useRef(false);
  const current = result?.key === key ? result : undefined;
  const data = current?.data;
  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    hiringService.getHireLeave(hire.hire_id, businessId).then(
      ({ data }) => {
        if (!cancelled) setResult({ key, data: data.data });
      },
      (failure) => {
        if (!cancelled) setResult({ key, error: getErrorMessage(failure) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [businessId, hire.hire_id, key]);
  useEffect(() => {
    const expirations =
      data?.requests
        .flatMap((request) =>
          request.documents.map((document) =>
            Date.parse(document.download_url_expires_at),
          ),
        )
        .filter((time) => time > Date.now()) ?? [];
    if (!expirations.length) return;
    const timer = setTimeout(
      () => setRevision((value) => value + 1),
      Math.max(1000, Math.min(...expirations) - Date.now() - 5000),
    );
    return () => clearTimeout(timer);
  }, [data]);
  async function decide() {
    if (!selected || writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      // Read first: a previous request may have succeeded despite a lost response.
      const latest = await hiringService.getHireLeave(hire.hire_id, businessId);
      const request = latest.data.data.requests.find(
        (item) => item.leave_id === selected.request.leave_id,
      );
      if (!request || request.status !== "requested") {
        setResult({ key, data: latest.data.data });
        if (request?.status === selected.decision) {
          setSelected(null);
          return;
        }
        setError("This request is no longer awaiting a decision.");
        return;
      }
      const response = await hiringService.decideHireLeave(
        hire.hire_id,
        request.leave_id,
        { decision: selected.decision, note: note.trim() || undefined },
        businessId,
      );
      setResult({ key, data: response.data.data });
      setSelected(null);
    } catch (failure) {
      try {
        const latest = await hiringService.getHireLeave(
          hire.hire_id,
          businessId,
        );
        setResult({ key, data: latest.data.data });
        if (
          latest.data.data.requests.find(
            (request) => request.leave_id === selected.request.leave_id,
          )?.status === selected.decision
        ) {
          setSelected(null);
          return;
        }
      } catch {
        /* Keep the original error. */
      }
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  if (!current)
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">Loading time off</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse rounded bg-[#EEEEF4]"
          />
        ))}
      </div>
    );
  if (!data)
    return (
      <div role="alert" className="space-y-4 p-6">
        <p>{current.error}</p>
        <Button onClick={() => setRevision((value) => value + 1)}>
          Try again
        </Button>
      </div>
    );
  const leaveLabel = (key: string) =>
    metadata.leave_types.find((option) => option.key === key)?.label ??
    humanizeKey(key);
  const statusLabel = (key: string) =>
    key === "requested"
      ? "Pending"
      : (metadata.leave_statuses.find((option) => option.key === key)
        ?.label ?? humanizeKey(key));
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = data.requests.filter(
    (request) => request.status === "approved" && request.start_date > today,
  );
  const taken = Object.values(data.summary.used).reduce(
    (sum, value) => sum + value,
    0,
  );
  const plural = (value: number, word: string) =>
    `${value} ${word}${value === 1 ? "" : "s"}`;
  const cards = [
    {
      label: "Days per year",
      value:
        data.summary.annual.entitlement === null
          ? "Nil"
          : plural(data.summary.annual.entitlement, "Day"),
      hint: "In the contract",
      tone: "text-[#3C329D]",
    },
    {
      label: "Pending Requests",
      value: plural(data.summary.pending_requests, "Request"),
      hint: "Awaiting Approval",
      tone: "text-[#DA6D1F]",
    },
    {
      label: "Days Upcoming",
      value: plural(
        upcoming.reduce((sum, request) => sum + request.days, 0),
        "Day",
      ),
      hint: `${plural(taken, "Day")} Taken`,
      tone: "text-[#3C329D]",
    },
    {
      label: "Days Available",
      value:
        data.summary.annual.available === null
          ? "Nil"
          : plural(data.summary.annual.available, "Day"),
      hint: "To book time off",
      tone: "text-[#0DB200]",
    },
  ];
  const viewed = data.requests.find((request) => request.leave_id === viewing);
  const canDecide = (request: HireLeaveRequest) =>
    request.status === "requested" && hire.status === "active";
  const openDecision = (
    request: HireLeaveRequest,
    decision: "approved" | "rejected",
  ) => {
    setSelected({ request, decision });
    setNote("");
    setError("");
  };
  const columns: Column<HireLeaveRequest>[] = [
    { header: "Leave Type", render: (request) => leaveLabel(request.leave_type) },
    { header: "Duration", render: (request) => plural(request.days, "Day") },
    {
      header: "Start Date",
      render: (request) => format(parseISO(request.start_date), "dd/MM/yyyy"),
    },
    {
      header: "End Date",
      render: (request) => format(parseISO(request.end_date), "dd/MM/yyyy"),
    },
    {
      header: "Notes",
      render: (request) => (
        <span className="line-clamp-1 max-w-[220px]">
          {request.notes || "—"}
        </span>
      ),
    },
    {
      header: "Status",
      render: (request) => (
        <span className={`font-medium ${STATUS_TONE[request.status] ?? ""}`}>
          {statusLabel(request.status)}
        </span>
      ),
    },
    {
      header: "",
      render: (request) => (
        <button
          type="button"
          className="font-medium text-[#1D1A27] hover:underline cursor-pointer"
          onClick={() => setViewing(request.leave_id)}
        >
          View
        </button>
      ),
    },
  ];
  const decisionModal = selected && (
    <Modal
      isOpen
      onClose={() => {
        if (!busy) setSelected(null);
      }}
      closeOnOutsideClick={!busy}
      className="max-w-[440px] p-6"
    >
      <div className="space-y-5">
        <h2 className="body-lg-semibold">
          {selected.decision === "approved" ? "Approve" : "Reject"} time off
        </h2>
        <p className="body-sm">
          {hire.full_name}: {selected.request.days} working days. The worker
          will be notified of your decision.
        </p>
        <Textarea
          name="decision_note"
          label="Note to worker"
          optional
          disabled={busy}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setError("");
          }}
        />
        {error && (
          <p role="alert" className="body-sm text-red-500">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button
            color="WHITE"
            disabled={busy}
            onClick={() => setSelected(null)}
          >
            Cancel
          </Button>
          <Button disabled={busy} onClick={() => void decide()}>
            {busy ? "Updating…" : "Confirm"}
          </Button>
        </div>
      </div>
    </Modal>
  );

  if (viewed)
    return (
      <div className="space-y-6">
        <div className="rounded border border-[#EBEBEF] bg-white p-6">
          <div className="flex flex-wrap items-center gap-4">
            <h3 className="text-lg font-semibold text-[#1D1A27]">
              {leaveLabel(viewed.leave_type)} leave
            </h3>
            <span
              className={`rounded px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[viewed.status] ?? "bg-[#EEEEF4] text-[#514A68]"
                }`}
            >
              {statusLabel(viewed.status)}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#363146]">
            {plural(viewed.days, "Day")} •{" "}
            {format(parseISO(viewed.start_date), "dd/MM/yyyy")} —{" "}
            {format(parseISO(viewed.end_date), "dd/MM/yyyy")}
          </p>

          <p className="mt-8 mb-2 text-sm font-medium text-[#1D1A27]">Notes</p>
          <div className="min-h-[86px] rounded border border-[#E4E4EC] p-3 text-sm text-[#514A68]">
            {viewed.notes || "No notes added."}
          </div>

          {viewed.decision_note && (
            <>
              <p className="mt-6 mb-2 text-sm font-medium text-[#1D1A27]">
                Decision note
              </p>
              <div className="rounded border border-[#E4E4EC] p-3 text-sm text-[#514A68]">
                {viewed.decision_note}
              </div>
            </>
          )}

          <p className="mt-10 mb-3 text-base font-semibold text-[#1D1A27]">
            Supporting documents
          </p>
          {viewed.documents.length ? (
            <ul className="divide-y divide-[#EEEEF4] rounded border border-[#EEEEF4]">
              {viewed.documents.map((document, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#F4F4F7]">
                      <DocumentIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-base text-[#1D1A27]">
                        {document.file_name}
                      </p>
                      <p className="text-sm text-[#514A68]">
                        {fileType(document.file_name)} •{" "}
                        {formatFileSize(document.size_bytes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <a
                      href={document.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${document.file_name}`}
                      className="flex h-9 w-11 items-center justify-center rounded border border-[#E4E4EC]"
                    >
                      <EyeDocumentIcon />
                    </a>
                    <a
                      href={document.download_url}
                      download={document.file_name}
                      aria-label={`Download ${document.file_name}`}
                      className="flex h-9 w-11 items-center justify-center rounded border border-[#E4E4EC]"
                    >
                      <DownloadDocsIcon />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#8B83A4]">No documents attached.</p>
          )}
        </div>
        <div className="mx-auto flex max-w-[600px] gap-4">
          <Button
            color="WHITE"
            className="flex-1"
            onClick={() => setViewing(null)}
          >
            Back
          </Button>
          {canDecide(viewed) && (
            <>
              <Button
                color="WHITE"
                className="flex-1"
                disabled={busy}
                onClick={() => openDecision(viewed, "rejected")}
              >
                Reject
              </Button>
              <Button
                className="flex-1"
                disabled={busy}
                onClick={() => openDecision(viewed, "approved")}
              >
                Approve
              </Button>
            </>
          )}
        </div>
        {decisionModal}
      </div>
    );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded border border-[#EBEBEF] bg-white p-6"
          >
            <p className="flex items-center gap-2 text-base text-[#1D1A27]">
              <span className={card.tone}>
                <UmbrellaIcon />
              </span>
              {card.label}
            </p>
            <p className="mt-4 text-xl font-semibold text-[#3C329D]">
              {card.value}
            </p>
            <p className="mt-2 text-sm text-[#514A68]">{card.hint}</p>
          </div>
        ))}
      </div>
      <div className="rounded border border-[#EBEBEF] bg-white p-6">
        <h3 className="mb-4 text-base font-medium text-[#1D1A27]">
          Leave Summary
        </h3>
        {data.requests.length ? (
          <Table
            data={data.requests}
            columns={columns}
            keyExtractor={(request) => request.leave_id}
          />
        ) : (
          <p className="py-10 text-center body-sm text-[#8B83A4]">
            No leave requests available yet.
          </p>
        )}
      </div>
      {decisionModal}
    </div>
  );
};

const STATUS_TONE: Record<string, string> = {
  approved: "text-[#0DB200]",
  requested: "text-[#DA6D1F]",
  rejected: "text-[#F04C4C]",
  cancelled: "text-[#8B83A4]",
};

const STATUS_BADGE: Record<string, string> = {
  approved: "bg-[#D7F8D4] text-[#0B7A00]",
  requested: "bg-[#FDEBDD] text-[#B4561A]",
  rejected: "bg-[#FDE2E2] text-[#C53030]",
};

const fileType = (name: string) =>
  name.includes(".") ? name.split(".").pop()!.toUpperCase() : "FILE";

