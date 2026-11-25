import { Link, useNavigate } from "react-router";
import { billContractPath, billPaymentPath, billsRoutes } from "../routes";
import {
  billDate,
  billMoney,
  billLabel,
  contractorName,
} from "../shared/read-formatters";
import Button from "@/components/shared/form/button";
import { StatsCard, StatsCardSkeleton } from "@/components/common/cards";
import { InfoIcon, RevenueIcon, PaidIcon } from "@/components/shared/icons";
import type { Column } from "@/components/shared/table";
import type {
  ContractorOverview,
  ContractorOverviewPayment,
  ContractorCurrencyTotal,
} from "@/utils/lib/types/contractor-bills.types";
import { BillPanel, Status } from "../shared/components";
import { BillEmpty, BillReadTable } from "../shared/read-components";
import { ReadError } from "@/components/shared/read-error";
import { useContractorRead } from "../shared/use-contractor-read";

const totals = (values?: ContractorCurrencyTotal[]) =>
  values
    ? values
        .map((value) => billMoney(value.amount, value.currency))
        .join(" / ") || "0"
    : "-";
const change = (value: number | null | undefined) =>
  value == null ? undefined : `${value > 0 ? "+" : ""}${value}% vs last month`;
function LoadingContent() {
  return (
    <div role="status" aria-busy="true" className="space-y-4 py-4">
      <span className="sr-only">Loading</span>
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="h-4 w-40 animate-pulse rounded bg-[#EEEEF4]"
        />
      ))}
    </div>
  );
}
export default function BillsOverview() {
  const navigate = useNavigate();
  const read = useContractorRead<ContractorOverview>("contractors/overview");
  const tiles = read.data?.tiles;
  const payment = read.data?.upcoming_payment;
  const cards = [
    {
      title: "Payments Due",
      value: totals(tiles?.payments_due.totals),
      subtitle: tiles ? `${tiles.payments_due.count} Invoices` : undefined,
      bottomText: change(tiles?.payments_due.change_percentage),
      icon: <RevenueIcon />,
      percentage: tiles?.payments_due.change_percentage,
    },
    {
      title: "Pending Approvals",
      value: tiles ? String(tiles.pending_approvals.items) : "-",
      subtitle: tiles
        ? `${tiles.pending_approvals.contracts} contracts`
        : undefined,
      bottomText: tiles
        ? `${tiles.pending_approvals.new_this_month} new this month`
        : undefined,
      icon: <InfoIcon />,
      percentage: undefined,
    },
    {
      title: "Total Paid",
      value: totals(tiles?.total_paid.totals),
      subtitle: tiles?.total_paid.month,
      bottomText: change(tiles?.total_paid.change_percentage),
      icon: <PaidIcon />,
      percentage: tiles?.total_paid.change_percentage,
    },
  ];
  const columns: Column<ContractorOverviewPayment>[] = [
    { header: "Contractor", render: (row) => contractorName(row.contractor) },
    {
      header: "Amount",
      render: (row) => billMoney(row.amount ?? row.total, row.currency),
    },
    { header: "Currency", accessor: "currency" },
    {
      header: "Status",
      render: (row) => <Status value={billLabel(row.status)} />,
    },
    {
      header: "",
      render: (row) => (
        <Link className="body-xs" to={billPaymentPath(row.invoice_id)}>
          View
        </Link>
      ),
    },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        {cards.map(({ percentage, ...card }) => (
          <div
            key={card.title}
            className="[&>div]:min-w-0 [&>div]:h-auto [&>div]:min-h-[172px] [&_svg]:size-4 [&_path]:stroke-current"
          >
            {read.loading ? (
              <StatsCardSkeleton />
            ) : (
              <StatsCard
                {...card}
                width="min-w-0"
                bottomTextType={
                  percentage == null
                    ? "neutral"
                    : percentage < 0
                      ? "negative"
                      : "positive"
                }
              />
            )}
          </div>
        ))}
      </div>
      {read.error ? (
        <BillPanel>
          <ReadError error={read.error} onRetry={read.reload} />
        </BillPanel>
      ) : (
        <>
          <BillPanel className="flex flex-wrap items-center justify-between gap-6">
            <div className={`${payment ? "" : "w-full"}`}>
              <h2 className="mb-3 body-sm-medium">Upcoming payment</h2>
              {read.loading ? (
                <LoadingContent />
              ) : payment ? (
                <>
                  <p className="body-xs text-(--color-text-caption)">
                    Amount due
                  </p>
                  <p className="mt-1 h6">
                    {billMoney(
                      payment.amount ?? payment.total,
                      payment.currency,
                    )}
                  </p>
                  <dl className="mt-3 grid gap-x-12 gap-y-3 sm:grid-cols-3">
                    {[
                      ["Invoice ID", payment.number || "-"],
                      ["Contractor", contractorName(payment.contractor)],
                      ["Payment due date", billDate(payment.due_date)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="body-xs text-(--color-text-caption)">
                          {label}
                        </dt>
                        <dd className="mt-1 body-sm">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <BillEmpty
                  title="No upcoming payment"
                  description="Your next payment due will appear here."
                  imageUrl="/assets/wallet-icon.svg"
                />
              )}
            </div>
            {payment && (
              <Button
                size="SMALL"
                className="min-w-32"
                disabled={!payment}
                onClick={() =>
                  payment &&
                  navigate(billsRoutes.pay, {
                    state: {
                      invoiceIds: [payment.invoice_id],
                      hireId: payment.hire_id,
                      returnTo: billsRoutes.overview,
                    },
                  })
                }
              >
                Pay
              </Button>
            )}
          </BillPanel>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(260px,1fr)]">
            <BillPanel className="min-w-0">
              <h2 className="mb-5 body-sm-medium">Recent Transactions</h2>
              <BillReadTable
                rows={read.data?.recent_transactions ?? []}
                columns={columns}
                loading={read.loading}
                onRetry={read.reload}
                keyExtractor={(row) => row.invoice_id}
                emptyTitle="No transactions yet"
                emptyDescription="Your contractor payments will appear here."
              />
            </BillPanel>
            <BillPanel className="self-start">
              <h2 className="border-b border-(--color-secondary) pb-4 body-sm-medium">
                Action Needed
              </h2>
              {read.loading ? (
                <LoadingContent />
              ) : read.data?.action_needed.length ? (
                read.data.action_needed.map((action) => (
                  <div
                    key={action.item_id}
                    className="border-b border-(--color-secondary) py-4 last:border-b-0 last:pb-0"
                  >
                    <h3 className="body-xs-medium">
                      {action.title || action.description || billLabel(action.type)}
                    </h3>
                    <p className="mt-2 body-xs text-(--color-text-caption)">
                      {contractorName(action.contractor)}
                      {action.due_date
                        ? ` - Due ${billDate(action.due_date)}`
                        : ""}
                    </p>
                    <p className="mt-2 body-xs">
                      {billMoney(action.amount, action.currency)}
                    </p>
                    <Link
                      to={billContractPath(action.hire_id)}
                      className="mt-4 inline-block body-xs text-(--color-text-active)"
                    >
                      View details
                    </Link>
                  </div>
                ))
              ) : (
                <BillEmpty
                  title="No action needed"
                  description="Items awaiting your approval will appear here."
                />
              )}
            </BillPanel>
          </div>
        </>
      )}
    </div>
  );
}
