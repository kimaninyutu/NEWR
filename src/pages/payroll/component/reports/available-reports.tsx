import { useState } from "react";
import { EyeIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "../../common/modal-shell";
import { RowActionMenu } from "../../common/row-action-menu";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import { payrollReports, type PayrollReport } from "./data";

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M12.75 8.75V9.55C12.75 10.67 12.75 11.23 12.53 11.66C12.34 12.03 12.03 12.34 11.66 12.53C11.23 12.75 10.67 12.75 9.55 12.75H3.95C2.83 12.75 2.27 12.75 1.84 12.53C1.47 12.34 1.16 12.03 0.97 11.66C0.75 11.23 0.75 10.67 0.75 9.55V8.75M3.42 5.42L6.75 8.75L10.08 5.42M6.75 8.75V0.75"
      stroke="#514A68"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ReportPreviewModal = ({ report }: { report: PayrollReport }) => (
  <ModalShell title={report.name}>
    <p className="body-sm text-[#363146]">{report.description}</p>
    <dl className="mt-6 space-y-3 body-sm text-[#363146]">
      <div className="flex justify-between">
        <dt>Period</dt>
        <dd>January – December 2026</dd>
      </div>
      <div className="flex justify-between">
        <dt>Currency</dt>
        <dd>USD equivalent</dd>
      </div>
    </dl>
  </ModalShell>
);

export const AvailableReports = () => {
  const { openModal } = useModal();
  const [menu, setMenu] = useState<{ report: PayrollReport; anchor: DOMRect } | null>(null);

  const toggleMenu = (report: PayrollReport, anchor: DOMRect) =>
    setMenu((current) => (current?.report.id === report.id ? null : { report, anchor }));

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
      <h2 className="body-md-semibold text-[#1D1A27]">Available Reports</h2>
      <table className="mt-6 w-full text-left body-md text-[#363146]">
        <thead className="bg-[#F8FAFC]">
          <tr>
            <th className="px-6 py-3 font-normal">Reports</th>
            <th className="w-16">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {payrollReports.map((report, index) => (
            <tr key={report.id} className={index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
              <td className="px-6 py-4">{report.name}</td>
              <td className="px-6 py-4 text-right">
                <button
                  type="button"
                  aria-label={`Actions for ${report.name}`}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => toggleMenu(report, event.currentTarget.getBoundingClientRect())}
                  className="inline-flex text-lg leading-none text-[#514A68]">
                  &#8943;
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {menu && (
        <RowActionMenu
          anchorRect={menu.anchor}
          onClose={() => setMenu(null)}
          items={[
            {
              key: "view",
              label: "View Report",
              icon: <EyeIcon />,
              onClick: () => openModal(<ReportPreviewModal report={menu.report} />),
            },
            {
              key: "download",
              label: "Download Report",
              icon: <DownloadIcon />,
              onClick: () =>
                openModal(
                  <PayrunStatusModal
                    title="Report Downloaded"
                    message={`The ${menu.report.name} has been downloaded.`}
                  />,
                ),
            },
          ]}
        />
      )}
    </article>
  );
};
