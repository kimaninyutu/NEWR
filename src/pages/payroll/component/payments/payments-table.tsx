import { useState } from "react";
import { Pagination } from "@/components/shared/pagination";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollPayment, PayrollPaymentsPage } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";
import { ListFilters } from "../../common/list-filters";
import { shortDate } from "../../common/pay-run-display";
import { RowActionMenu } from "../../common/row-action-menu";
import { LoadingStatus } from "../../common/shimmer";
import { ShimmerRows } from "../../common/shimmer-rows";
import type { useSearchedPages } from "../../common/use-searched-pages";
import { useStatusLabels } from "../../common/use-status-labels";
import {
  employeeName,
  paymentMethodLabel,
  paymentStatusColor,
} from "./payments-view";
import { usePaymentActions } from "./use-payment-actions";

export const PAYMENTS_LIMIT = 20;

/** Rows shimmered while loading: enough to show the table, not a full page. */
const SHIMMER_ROWS = 5;

const columns = ["Employee", "Pay Date", "Amount", "Currency", "Method", "Status", ""] as const;

interface PaymentsTableProps {
  /** The tab's read of the payments, shared with the tiles. */
  payments: ReturnType<typeof useSearchedPages<PayrollPaymentsPage>>;
}

/** Every payout across processed runs, searchable by employee. */
export const PaymentsTable = ({ payments }: PaymentsTableProps) => {
  const { read, latest, page, loading, filters, setPage } = payments;
  const { itemsFor, receiptError } = usePaymentActions(read.reload);
  const [menu, setMenu] = useState<{ payment: PayrollPayment; rect: DOMRect } | null>(null);
  const statuses = useStatusLabels("payment_statuses");
  const totalPages = latest?.pagination.total_pages ?? 0;

  return (
    <div className="border border-[#EEEEF4] bg-white p-4">
      <h2 className="body-md-semibold text-[#1D1A27] mb-5 mt-3">Payments</h2>
      <ListFilters
        placeholder="Search employee"
        statuses={statuses.options}
        {...filters}
      />

      {receiptError && (
        <p role="alert" className="mt-3 body-sm text-(--color-text-error)">
          {receiptError}
        </p>
      )}

      {read.error ? (
        <ReadError error={read.error} onRetry={read.reload} />
      ) : (
        <div className="mt-5 overflow-x-auto">
          {loading && <LoadingStatus label="Loading payments" />}
          <table
            aria-busy={loading}
            className="w-full min-w-[720px] border-collapse text-center text-sm"
          >
            <thead className="bg-[#F8FAFC] text-[#363146]">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-3 py-3 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <ShimmerRows rows={SHIMMER_ROWS} columns={columns.length} />
              ) : (
                read.data?.payments.map((payment, index) => {
                  const name = employeeName(payment);
                  return (
                    <tr
                      key={payment.item_id}
                      className={`text-[#363146] ${index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}`}
                    >
                      <td className="px-3 py-4">{name}</td>
                      <td className="px-3 py-4">
                        {shortDate(payment.run.pay_date)}
                      </td>
                      <td className="px-3 py-4">
                        {formatMoney(
                          Number(payment.amount),
                          payment.currency,
                          2,
                        )}
                      </td>
                      <td className="px-3 py-4">{payment.currency}</td>
                      <td className="px-3 py-4">
                        {paymentMethodLabel(payment.method)}
                      </td>
                      <td
                        className={`px-3 py-4 ${paymentStatusColor(payment.status)}`}
                      >
                        {statuses.label(payment.status)}
                      </td>
                      <td className="px-3 py-4 text-right">
                        <button
                          type="button"
                          aria-label={`Actions for ${name}`}
                          onMouseDown={(event) => event.stopPropagation()}
                          onClick={(event) => {
                            const rect =
                              event.currentTarget.getBoundingClientRect();
                            setMenu((current) =>
                              current?.payment.item_id === payment.item_id
                                ? null
                                : { payment, rect },
                            );
                          }}
                          className="inline-flex text-lg leading-none text-[#514A68]"
                        >
                          &#8943;
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
              {!loading && read.data?.payments.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-6 text-center text-[#8B83A4]"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <img
                        src="/assets/wallet-icon.svg"
                        alt=""
                        className="mb-4 w-25"
                      />
                      <p>No payments found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      {menu && (
        <RowActionMenu
          anchorRect={menu.rect}
          onClose={() => setMenu(null)}
          items={itemsFor(menu.payment)}
        />
      )}
    </div>
  );
};
