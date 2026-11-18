import { useState } from "react";
import {
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SkipIcon,
  TrashIcon,
} from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import {
  payRunHistory,
  type PayRunHistoryRow,
  type PayRunHistoryStatus,
} from "../data";
import { AddAdjustmentModal } from "../modals/add-adjustment-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ConfirmActionModal } from "./confirm-action-modal";
import { RowActionMenu } from "../../../common/row-action-menu";

const columns = [
  { key: "name", label: "Name" },
  { key: "cycle", label: "Pay Cycle" },
  { key: "payDay", label: "Pay Day" },
  { key: "status", label: "Status" },
] as const;

const statusColor: Record<PayRunHistoryStatus, string> = {
  Pending: "text-[#F58A07]",
  Processed: "text-[#3C329D]",
  Skipped: "text-[#514A68]",
  Cancelled: "text-[#E34343]",
  Completed: "text-[#078900]",
};

export const PayRunHistoryTable = ({ title = "Pay Runs" }: { title?: string }) => {
  const { openModal } = useModal();
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState(payRunHistory);
  const [menu, setMenu] = useState<{
    row: PayRunHistoryRow;
    rect: DOMRect;
  } | null>(null);

  const rows = history.filter((row) =>
    row.name.toLowerCase().includes(search.toLowerCase()),
  );

  const removeRow = (row: PayRunHistoryRow) =>
    openModal(
      <ConfirmActionModal
        title="Remove Pay Run"
        message={`Are you sure you want to remove the ${row.name} pay run?`}
        confirmLabel="Remove"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Pay Run Removed"
              message={`The ${row.name} pay run has been removed.`}
              onDone={() =>
                setHistory((current) =>
                  current.filter((item) => item.id !== row.id),
                )
              }
            />,
          )
        }
      />,
    );

  const skipRow = (row: PayRunHistoryRow) =>
    openModal(
      <ConfirmActionModal
        title="Skip Pay Run"
        message={`Are you sure you want to skip the ${row.name} pay run?`}
        confirmLabel="Skip Schedule"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Pay Run Skipped"
              message={`You have successfully skipped the ${row.name} pay run for the ${row.cycle} pay cycle.`}
            />,
          )
        }
      />,
    );

  return (
    <div className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
      <h2 className="mb-5 body-sm-semibold text-[#1D1A27]">{title}</h2>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-9 max-w-[363px] flex-1 items-center gap-2 rounded border border-[#EEEEF4] px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search pay run"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-full w-full text-sm text-[#514A68] focus:outline-none"
          />
        </div>
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded bg-[#EEEEF4] px-3 text-[#363146]">
          <FilterIcon />
          Filter
        </button>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left body-xs">
          <thead className="bg-[#F8FAFC] text-base font-medium text-[#363146]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`py-3 font-medium ${
                    column.key === "name" ? "px-5" : "px-3"
                  }`}>
                  {column.label}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-[#EEEEF4] text-base text-[#363146]">
                <td className="px-5 py-3.5">{row.name}</td>
                <td className="px-3 py-3.5">{row.cycle}</td>
                <td className="px-3 py-3.5">{row.payDay}</td>
                <td className={`px-3 py-3.5 ${statusColor[row.status]}`}>
                  {row.status}
                </td>
                <td className="px-3 py-3.5 text-right">
                  <button
                    type="button"
                    aria-label={`Actions for ${row.name}`}
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      const rect =
                        event.currentTarget.getBoundingClientRect();
                      setMenu((current) =>
                        current?.row.id === row.id ? null : { row, rect },
                      );
                    }}
                    className="inline-flex text-lg leading-none text-[#514A68]">
                    &#8943;
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-6 text-center text-[#8B83A4]">
                  No pay runs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {menu && (
        <RowActionMenu
          anchorRect={menu.rect}
          onClose={() => setMenu(null)}
          items={[
            {
              key: "adjust",
              label: "Add Adjustments",
              icon: <PlusIcon color="#514A68" />,
              onClick: () => openModal(<AddAdjustmentModal />),
            },
            {
              key: "skip",
              label: "Skip Employee",
              icon: <SkipIcon color="#514A68" />,
              onClick: () => skipRow(menu.row),
            },
            {
              key: "remove",
              label: "Remove Employee",
              icon: <TrashIcon />,
              danger: true,
              onClick: () => removeRow(menu.row),
            },
          ]}
        />
      )}
    </div>
  );
};
