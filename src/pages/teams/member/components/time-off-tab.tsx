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
  const cards = [
    {
      label: "Days per year",
      value: data.summary.annual.entitlement ?? "Legal minimum",
    },
    { label: "Pending", value: data.summary.pending_requests },
    { label: "Days spent", value: data.summary.annual.used },
    {
      label: "Days available",
      value: data.summary.annual.available ?? "Legal minimum",
    },
  ];
  const columns: Column<HireLeaveRequest>[] = [
    {
      header: "Leave Type",
      render: (request) =>
        metadata.leave_types.find((option) => option.key === request.leave_type)
          ?.label ?? request.leave_type,
    },
    {
      header: "Start Date",
      render: (request) => format(parseISO(request.start_date), "dd/MM/yyyy"),
    },
    {
      header: "End Date",
      render: (request) => format(parseISO(request.end_date), "dd/MM/yyyy"),
    },
    { header: "Days", render: (request) => request.days },
    {
      header: "Status",
      render: (request) =>
        metadata.leave_statuses.find((option) => option.key === request.status)
          ?.label ?? request.status,
    },
    {
      header: "Details",
      render: (request) => (
        <div className="space-y-1">
          <p>{request.notes}</p>
          {request.decision_note && <p>Decision: {request.decision_note}</p>}
          {request.documents.map((document, index) => (
            <a
              key={index}
              href={document.download_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[#3C329D] underline"
            >
              {document.file_name}
            </a>
          ))}
        </div>
      ),
    },
    {
      header: "",
      render: (request) =>
        request.status === "requested" && hire.status === "active" ? (
          <div className="flex gap-3">
            {(["approved", "rejected"] as const).map((decision) => (
              <button
                key={decision}
                type="button"
                disabled={busy}
                className="text-[#3C329D] hover:underline"
                onClick={() => {
                  setSelected({ request, decision });
                  setNote("");
                  setError("");
                }}
              >
                {decision === "approved" ? "Approve" : "Reject"}
              </button>
            ))}
          </div>
        ) : null,
    },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="space-y-3 rounded bg-white p-4">
            <p className="body-sm">{card.label}</p>
            <p className="body-lg-semibold text-[#3C329D]">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded border border-[#EBEBEF] bg-white p-6">
        <h3 className="mb-4 body-md-semibold">Leave Summary</h3>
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
      {selected && (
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
      )}
    </div>
  );
};
