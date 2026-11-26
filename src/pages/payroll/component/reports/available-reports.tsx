import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { RowActionMenu } from "../../common/row-action-menu";
import { RegisterDownloadModal } from "./register-download-modal";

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

/** The API has the register; the others are not available yet. */
const REPORTS = [
  { name: "Payroll Register", available: true },
  { name: "Tax Filing Report", available: false },
  { name: "Pension Report", available: false },
  { name: "Variance Report", available: false },
] as const;

export const AvailableReports = () => {
  const { openModal } = useModal();
  const [menu, setMenu] = useState<DOMRect | null>(null);

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
      <h2 className="body-md-semibold text-[#1D1A27]">Available Reports</h2>
      <table className="mt-6 w-full text-left body-md text-[#363146]">
        <thead className="bg-[#F8FAFC]">
          <tr>
            <th className="px-6 py-3 font-normal">Reports</th>
            <th className="w-32">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {REPORTS.map((report, index) => (
            <tr key={report.name} className={index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
              <td className="px-6 py-4">{report.name}</td>
              <td className="px-6 py-4 text-right">
                {report.available ? (
                  <button
                    type="button"
                    aria-label={`Actions for ${report.name}`}
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      setMenu((current) => (current ? null : rect));
                    }}
                    className="inline-flex text-lg leading-none text-[#514A68]">
                    &#8943;
                  </button>
                ) : (
                  <span className="whitespace-nowrap body-xs text-[#8B83A4]">Coming soon</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {menu && (
        <RowActionMenu
          anchorRect={menu}
          onClose={() => setMenu(null)}
          items={[
            {
              key: "download",
              label: "Download Report",
              icon: <DownloadIcon />,
              onClick: () => openModal(<RegisterDownloadModal />),
            },
          ]}
        />
      )}
    </article>
  );
};
