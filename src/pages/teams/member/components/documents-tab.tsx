import { useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { useSelector } from "react-redux";
import { Table, type Column } from "@/components/shared/table";
import Button from "@/components/shared/form/button";
import Select from "@/components/shared/form/select";
import FileInput from "@/components/shared/form/file-input";
import Modal from "@/components/shared/modal";
import { SearchIcon } from "@/components/shared/icons";
import type { Hire, HireDocumentInput } from "@/utils/lib/types/hiring.types";
import { formatFileSize } from "@/utils/utils";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { hiringService } from "@/api/services/hiring.service";
import {
  selectOptions,
  useHiringMetadata,
} from "../../hooks/hiring-form-context";
import HireActionMenu from "../../common/hire-action-menu";
import HirePdfPreview from "../../common/hire-pdf-preview";

interface DocumentRow {
  id: string;
  name: string;
  category: string;
  created_at: string;
  size_bytes: number | null;
  url: string | null;
  removable: boolean;
}
export const DocumentsTab = ({
  hire,
  onUpdate,
}: {
  hire: Hire;
  onUpdate: (hire: Hire) => void;
}) => {
  const metadata = useHiringMetadata();
  const businessId = useSelector(selectBusinessId) as string;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState(false);
  const [removing, setRemoving] = useState<DocumentRow | null>(null);
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const uploaded = useRef<HireDocumentInput | null>(null);
  const editable = !["cancelled", "terminated"].includes(hire.status);
  const label = (key: string) =>
    [
      ...metadata.document_categories,
      ...metadata.submitted_document_kinds,
      ...metadata.onboarding_document_source_types,
    ].find((option) => option.key === key)?.label ?? key;
  const allDocuments: DocumentRow[] = [
    ...hire.documents.map((document) => ({
      id: document.document_id,
      name: document.file_name,
      category: document.category,
      created_at: document.created_at,
      size_bytes: document.size_bytes,
      url: document.download_url,
      removable: true,
    })),
    ...(hire.onboarding_documents ?? []).map((document) => ({
      id: document.document_id,
      name: document.file_name ?? document.title,
      category: document.source_type,
      created_at: document.created_at,
      size_bytes: document.size_bytes,
      url:
        document.source_type === "link" ? document.url : document.download_url,
      removable: false,
    })),
    ...(hire.submitted_documents ?? []).map((document) => ({
      id: document.document_id,
      name: document.file_name,
      category: document.kind,
      created_at: document.created_at,
      size_bytes: document.size_bytes,
      url: document.download_url,
      removable: false,
    })),
  ];
  const documents = allDocuments.filter(
    (document) =>
      document.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!filter || document.category === filter),
  );
  async function add() {
    if (writing.current) return;
    if (!file || !category) {
      setError("Choose a category and file.");
      return;
    }
    if (
      !metadata.uploads.accepted_mime_types.includes(file.type) ||
      file.size > metadata.uploads.max_size_bytes
    ) {
      setError("Choose a supported file within the upload size limit.");
      return;
    }
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const document =
        uploaded.current ??
        (await hiringService.uploadDocument(file, category, businessId));
      uploaded.current = document;
      // Reconcile a retry before registering the same uploaded file again.
      const latest = await hiringService.getHire(hire.hire_id, businessId);
      if (
        latest.data.data.hire.documents.some(
          (item) => item.file_key === document.file_key,
        )
      ) {
        onUpdate(latest.data.data.hire);
        setAdding(false);
        return;
      }
      const response = await hiringService.addHireDocument(
        hire.hire_id,
        document,
        businessId,
      );
      onUpdate(response.data.data.hire);
      setAdding(false);
    } catch (failure) {
      try {
        const latest = await hiringService.getHire(hire.hire_id, businessId);
        if (
          uploaded.current &&
          latest.data.data.hire.documents.some(
            (item) => item.file_key === uploaded.current?.file_key,
          )
        ) {
          onUpdate(latest.data.data.hire);
          setAdding(false);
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
  async function remove() {
    if (!removing || writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await hiringService.removeHireDocument(
        hire.hire_id,
        removing.id,
        businessId,
      );
      onUpdate(response.data.data.hire);
      setRemoving(null);
    } catch (failure) {
      try {
        const latest = await hiringService.getHire(hire.hire_id, businessId);
        if (
          !latest.data.data.hire.documents.some(
            (document) => document.document_id === removing.id,
          )
        ) {
          onUpdate(latest.data.data.hire);
          setRemoving(null);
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
  const columns: Column<DocumentRow>[] = [
    { header: "Document Name", accessor: "name" },
    { header: "Category", render: (document) => label(document.category) },
    {
      header: "Uploaded on",
      render: (document) => format(parseISO(document.created_at), "dd/MM/yyyy"),
    },
    {
      header: "Size",
      render: (document) => formatFileSize(document.size_bytes),
    },
    {
      header: "",
      render: (document) => (
        <HireActionMenu label={`Actions for ${document.name}`}>
          {document.url && (
            <a
              href={document.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-3 py-2 text-left body-sm hover:bg-[#F7F8FA]"
            >
              Download
            </a>
          )}
          {editable && document.removable && (
            <button
              type="button"
              className="w-full px-3 py-2 text-left body-sm text-red-500 hover:bg-[#F7F8FA]"
              onClick={() => {
                setRemoving(document);
                setError("");
              }}
            >
              Remove
            </button>
          )}
        </HireActionMenu>
      ),
    },
  ];
  return (
    <div className="rounded border border-[#EBEBEF] bg-white p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-full items-center gap-2 rounded border border-[#EEEEF4] px-3 sm:w-[273px]">
            <SearchIcon />
            <input
              aria-label="Search documents"
              placeholder="Search documents"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-full w-full text-sm text-[#514A68] outline-none"
            />
          </div>
          <Select
            name="document_filter"
            aria-label="Filter by category"
            placeholder="All categories"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            options={[
              { value: "", label: "All categories" },
              ...Array.from(
                new Set(allDocuments.map((document) => document.category)),
              ).map((key) => ({ value: key, label: label(key) })),
            ]}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          {(hire.agreement?.pdf_available || hire.agreement?.document) && (
            <Button color="WHITE" onClick={() => setPreview(true)}>
              View Agreement
            </Button>
          )}
          {editable && (
            <Button
              onClick={() => {
                setAdding(true);
                setCategory("");
                setFile(null);
                uploaded.current = null;
                setError("");
              }}
            >
              Add Document
            </Button>
          )}
        </div>
      </div>
      {documents.length ? (
        <Table
          data={documents}
          columns={columns}
          keyExtractor={(document) => document.id}
        />
      ) : (
        <p className="py-10 text-center text-sm text-[#8B83A4]">
          {search || filter
            ? "No matching documents."
            : "No documents uploaded yet."}
        </p>
      )}
      {preview && (
        <HirePdfPreview
          hireId={hire.hire_id}
          businessId={businessId}
          kind={hire.agreement?.type === "upload" ? "upload" : "agreement"}
          onClose={() => setPreview(false)}
        />
      )}
      {adding && (
        <Modal
          isOpen
          onClose={() => {
            if (!busy) setAdding(false);
          }}
          closeOnOutsideClick={!busy}
          className="max-w-[440px] p-6"
        >
          <form
            className="space-y-5"
            aria-label="Add document"
            onSubmit={(event) => {
              event.preventDefault();
              void add();
            }}
          >
            <h2 className="body-lg-semibold">Add Document</h2>
            <Select
              name="category"
              label="Category"
              required
              disabled={busy}
              value={category}
              options={selectOptions(metadata.document_categories)}
              onChange={(event) => {
                setCategory(event.target.value);
                uploaded.current = null;
                setError("");
              }}
            />
            <FileInput
              name="team_document"
              label="Document"
              disabled={busy}
              accept={metadata.uploads.accepted_mime_types.join(",")}
              acceptedMimeTypes={metadata.uploads.accepted_mime_types}
              maxSizeBytes={metadata.uploads.max_size_bytes}
              onChange={(files) => {
                setFile(files?.[0] ?? null);
                uploaded.current = null;
                setError("");
              }}
            />
            {error && (
              <p role="alert" className="body-sm text-red-500">
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-1">
              <Button
                type="button"
                color="WHITE"
                disabled={busy}
                onClick={() => setAdding(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Adding…" : "Add Document"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {removing && (
        <Modal
          isOpen
          onClose={() => {
            if (!busy) setRemoving(null);
          }}
          closeOnOutsideClick={!busy}
          className="max-w-[400px] p-6"
        >
          <div className="space-y-5">
            <h2 className="body-lg-semibold">Remove Document</h2>
            <p className="body-sm">Remove {removing.name} from this profile?</p>
            {error && (
              <p role="alert" className="body-sm text-red-500">
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Button
                color="WHITE"
                disabled={busy}
                onClick={() => setRemoving(null)}
              >
                Cancel
              </Button>
              <Button disabled={busy} onClick={() => void remove()}>
                {busy ? "Removing…" : "Remove"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
