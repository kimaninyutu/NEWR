import { useState } from "react";
import {
  FilterIcon,
  SearchIcon,
} from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import {
  RowActionMenu,
  type RowActionItem,
} from "../../common/row-action-menu";
import { PayrunStatusModal } from "../payruns/modals/payrun-status-modal";
import {
  paymentRows,
  paymentStatusColor,
  type PaymentRow,
  type PaymentStatus,
} from "./data";
import { PaymentDetailModal } from "./payment-detail-modal";

const columns = [
  "Employee",
  "Amount",
  "Currency",
  "Method",
  "Status",
] as const;

export const PaymentsTable = () => {
  const { openModal } = useModal();
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState(paymentRows);
  const [menu, setMenu] = useState<{ row: PaymentRow; rect: DOMRect } | null>(
    null,
  );

  const shown = rows.filter((row) =>
    row.employee.toLowerCase().includes(search.toLowerCase()),
  );

  const retryPayment = (row: PaymentRow) =>
    openModal(
      <PayrunStatusModal
        title="Payment Retried"
        message={`The payment for ${row.employee} has been re-queued.`}
        onDone={() =>
          setRows((current) =>
            current.map((item) =>
              item.id === row.id
                ? { ...item, status: "Pending" as PaymentStatus }
                : item,
            ),
          )
        }
      />,
    );

  const menuItems = (row: PaymentRow): RowActionItem[] => {
    const view: RowActionItem = {
      key: "view",
      label: "View Payment",
      icon: (
        <svg
          width="15"
          height="11"
          viewBox="0 0 15 11"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0.925915 5.89212C0.835124 5.74836 0.789728 5.67648 0.764316 5.56561C0.745228 5.48233 0.745228 5.351 0.764316 5.26772C0.789728 5.15685 0.835124 5.08497 0.925915 4.94121C1.67619 3.75323 3.90943 0.75 7.31277 0.75C10.7161 0.75 12.9494 3.75323 13.6996 4.94121C13.7904 5.08497 13.8358 5.15685 13.8612 5.26772C13.8803 5.351 13.8803 5.48233 13.8612 5.56561C13.8358 5.67648 13.7904 5.74836 13.6996 5.89212C12.9494 7.08011 10.7161 10.0833 7.31277 10.0833C3.90943 10.0833 1.67619 7.08011 0.925915 5.89212Z"
            stroke="#514A68"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M7.31277 7.41667C8.41734 7.41667 9.31277 6.52124 9.31277 5.41667C9.31277 4.3121 8.41734 3.41667 7.31277 3.41667C6.2082 3.41667 5.31277 4.3121 5.31277 5.41667C5.31277 6.52124 6.2082 7.41667 7.31277 7.41667Z"
            stroke="#514A68"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      onClick: () => openModal(<PaymentDetailModal row={row} />),
    };

    if (row.status === "Failed") {
      return [
        view,
        {
          key: "retry",
          label: "Retry Payment",
          icon: (
            <svg
              width="15"
              height="14"
              viewBox="0 0 15 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M13.8833 7.75L12.5504 6.41667L11.2166 7.75M12.75 6.75C12.75 10.0637 10.0637 12.75 6.75 12.75C3.43629 12.75 0.75 10.0637 0.75 6.75C0.75 3.43629 3.43629 0.75 6.75 0.75C8.95128 0.75 10.8757 1.93542 11.9197 3.70273M6.75 3.41667V6.75L8.75 8.08333"
                stroke="#514A68"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          ),
          onClick: () => retryPayment(row),
        },
      ];
    }

    if (row.status === "Completed") {
      return [
        view,
        {
          key: "receipt",
          label: "Download Receipt",
          icon: (
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.75 8.75V9.55C12.75 10.6701 12.75 11.2302 12.532 11.658C12.3403 12.0343 12.0343 12.3403 11.658 12.532C11.2302 12.75 10.6701 12.75 9.55 12.75H3.95C2.82989 12.75 2.26984 12.75 1.84202 12.532C1.46569 12.3403 1.15973 12.0343 0.967987 11.658C0.75 11.2302 0.75 10.6701 0.75 9.55V8.75M3.41667 5.41667L6.75 8.75L10.0833 5.41667M6.75 8.75V0.75"
                stroke="#514A68"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          ),
          onClick: () =>
            openModal(
              <PayrunStatusModal
                title="Receipt Downloaded"
                message={`Receipt for ${row.employee}'s payment has been downloaded.`}
              />,
            ),
        },
      ];
    }

    return [view];
  };

  return (
    <div className="border border-[#EEEEF4] bg-white p-4">
      <h2 className="body-md-semibold text-[#1D1A27] mb-5 mt-3">Payments</h2>

      <div className="flex flex-wrap items-center gap-3 mb-5">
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
        <table className="w-full min-w-[640px] border-collapse text-center text-sm">
          <thead className="bg-[#F8FAFC] text-[#363146]">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-3 py-3 font-medium">
                  {column}
                </th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => (
              <tr
                key={row.id}
                className={`text-[#363146] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}>
                <td className="px-3 py-4">{row.employee}</td>
                <td className="px-3 py-4">${row.amount.toLocaleString()}</td>
                <td className="px-3 py-4">{row.currency}</td>
                <td className="px-3 py-4">{row.method}</td>
                <td className={`px-3 py-4 ${paymentStatusColor[row.status]}`}>
                  {row.status}
                </td>
                <td className="px-3 py-4 text-right">
                  <button
                    type="button"
                    disabled={row.status === "Pending"}
                    aria-label={`Actions for ${row.employee}`}
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      setMenu((current) =>
                        current?.row.id === row.id ? null : { row, rect },
                      );
                    }}
                    className="inline-flex text-lg leading-none text-[#514A68] disabled:cursor-not-allowed disabled:opacity-30">
                    &#8943;
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#8B83A4]">
                  No payments found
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
          items={menuItems(menu.row)}
          
        />
      )}
    </div>
  );
};
