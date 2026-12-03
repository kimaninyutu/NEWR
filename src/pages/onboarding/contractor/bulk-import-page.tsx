import { useState } from "react";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { AgreementPreviewModal, SectionCard } from "../components/onboarding-ui";

export default function BulkImportPage() {
  useDocumentTitle("Rolla Business - Bulk Contractor Import");
  const [fileName, setFileName] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  return <div className="mx-auto w-full max-w-5xl space-y-6"><div><p className="body-sm font-medium text-(--color-text-active)">Contractor onboarding</p><h1 className="h5 mt-1 text-(--color-text-heading)">Import contractors in bulk</h1><p className="body-sm mt-2 text-(--color-text-caption)">Upload a CSV, review the rows, and preview the standard agreement before importing.</p></div><SectionCard title="Import file" description="Use a CSV with one contractor per row."><label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#DFDFEA] bg-[#F8FAFC] p-10 text-center"><span className="body-sm-medium text-(--color-text-body)">{fileName || "Choose a CSV file"}</span><span className="body-xs mt-2 text-(--color-text-caption)">CSV files only</span><input type="file" accept=".csv,text/csv" className="hidden" onChange={e => setFileName(e.target.files?.[0]?.name ?? "")} /></label></SectionCard><SectionCard title="Rolla Standard Agreement" description="Agreement preview remains available during bulk onboarding."><button type="button" onClick={() => setPreviewOpen(true)} className="rounded bg-[#3C329D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#282170]">Preview agreement</button><AgreementPreviewModal open={previewOpen} agreement={{ name: "Rolla Standard Agreement" }} onClose={() => setPreviewOpen(false)} /></SectionCard></div>;
}
