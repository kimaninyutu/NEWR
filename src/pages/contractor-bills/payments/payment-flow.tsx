import { ArrowLeft } from "@/components/shared/icons";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import ProcessingModal from "@/components/shared/processing-modal";
import type { Column } from "@/components/shared/table";
import { Pagination } from "@/components/shared/pagination";
import HireWizardProgress from "@/pages/teams/common/hire-wizard-progress";
import { BillPanel, CurrencyFlag, Status } from "../shared/components";
import { BillReadTable, BillEmpty } from "../shared/read-components";
import { ReadError } from "@/components/shared/read-error";
import {
  billDate,
  billMoney,
  billLabel,
  contractorName,
} from "../shared/read-formatters";
import { plural } from "@/utils/lib/plural";
import { shortPeriod } from "../invoice-cycle/invoice-cycle";
import { useBillPayment, canPayInvoice } from "./use-bill-payment";
import BillPaymentOtp from "./payment-otp-dialog";
import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";
import type { WalletData } from "@/utils/lib/types/wallet.types";

const steps = [
  { label: "Select Invoice" },
  { label: "Payment wallet" },
  { label: "Confirmation" },
];
const titles = [
  "Select Invoices",
  "Payment Wallet",
  "Review and confirm payment",
];
const descriptions = [
  "Select the invoices you want to pay",
  "Select the wallet you want to use to make this payment",
  "Check your selected invoices and payment wallet before confirming this payment.",
];
function WalletCard({
  wallet,
  selected,
  summary = false,
}: {
  wallet: Pick<WalletData, "account_id" | "currency" | "balance">;
  selected: boolean;
  summary?: boolean;
}) {
  const name =
    new Intl.DisplayNames(["en"], { type: "currency" }).of(wallet.currency) ||
    wallet.currency;
  return (
    <div
      className={`rounded-[3px] border p-4 text-left ${selected ? "border-(--color-text-active)" : "border-(--color-primary)"}`}
    >
      <p className="flex flex-wrap items-center gap-2 body-sm">
        <CurrencyFlag currency={wallet.currency} />
        {name} ({wallet.currency})
        <span className="ml-2 rounded bg-(--color-surface-success) px-2 py-1 body-xs text-(--color-text-success)">
          Active
        </span>
      </p>
      <p
        className={`mt-4 text-(--color-text-caption) ${summary ? "body-sm" : "body-xs"}`}
      >
        Available Balance:{" "}
        <span
          className={`${summary ? "mt-2 block body-lg-semibold" : "ml-2 body-xs-medium"} text-(--color-text-active)`}
        >
          {billMoney(wallet.balance, wallet.currency)}
        </span>
      </p>
    </div>
  );
}
// The balance to pay; a credited replacement also shows how it is reached.
function AmountDue({ invoice }: { invoice: ContractorInvoice }) {
  const credited = Number(invoice.credited_amount) > 0;
  return (
    <>
      {billMoney(invoice.balance_due, invoice.currency)}
      {credited && (
        <span className="mt-1 block body-xs text-(--color-text-caption)">
          {billMoney(invoice.total, invoice.currency)} less{" "}
          {billMoney(invoice.credited_amount, invoice.currency)} paid
        </span>
      )}
    </>
  );
}
// The list draws each invoice twice (table and mobile card), so each place
// needs its own id for the note its checkbox points to.
type RowPlace = "table" | "card";
const refusalId = (place: RowPlace, invoiceId: string) =>
  `refusal-${place}-${invoiceId}`;
// Why the pay quote refused this invoice, under its number.
function RefusalNote({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 body-xs text-(--color-text-error)">
      {message}
    </p>
  );
}
export default function BillPaymentFlow() {
  const payment = useBillPayment();
  const columns: Column<ContractorInvoice>[] = [
    {
      header: "Invoice ID",
      render: (invoice) => invoice.number || "Not issued",
    },
    {
      header: "Contractor",
      render: (invoice) => contractorName(invoice.contractor),
    },
    {
      header: "Pay Period",
      render: (invoice) =>
        shortPeriod(invoice.period_start, invoice.period_end),
    },
    { header: "Due Date", render: (invoice) => billDate(invoice.due_date) },
    {
      header: "Amount Due",
      render: (invoice) => <AmountDue invoice={invoice} />,
    },
    {
      header: "Status",
      render: (invoice) => <Status value={billLabel(invoice.display_status)} />,
    },
  ];
  const eligible = payment.available.filter(
    (invoice) =>
      canPayInvoice(invoice) &&
      (!payment.currency || invoice.currency === payment.currency),
  );
  const checkbox = (invoice: ContractorInvoice, place: RowPlace) => (
    <input
      type="checkbox"
      aria-label={`Select ${invoice.number || "invoice"}`}
      aria-describedby={
        payment.refusal(invoice.invoice_id)
          ? refusalId(place, invoice.invoice_id)
          : undefined
      }
      checked={payment.selectedIds.includes(invoice.invoice_id)}
      disabled={
        !canPayInvoice(invoice) ||
        (!!payment.currency && invoice.currency !== payment.currency)
      }
      onChange={() => payment.select(invoice)}
      className="mx-auto block size-4 shrink-0 cursor-pointer accent-(--color-text-active) disabled:cursor-not-allowed"
    />
  );
  const selectionColumns: Column<ContractorInvoice>[] = [
    {
      header: (
        <input
          type="checkbox"
          aria-label="Select all eligible invoices on this page"
          checked={
            eligible.length > 0 &&
            eligible.every((invoice) =>
              payment.selectedIds.includes(invoice.invoice_id),
            )
          }
          ref={(element) => {
            if (element)
              element.indeterminate =
                eligible.some((invoice) =>
                  payment.selectedIds.includes(invoice.invoice_id),
                ) &&
                !eligible.every((invoice) =>
                  payment.selectedIds.includes(invoice.invoice_id),
                );
          }}
          onChange={payment.selectAll}
          className="mx-auto block size-4 cursor-pointer accent-(--color-text-active)"
        />
      ),
      render: (invoice) => checkbox(invoice, "table"),
    },
    {
      ...columns[0],
      render: (invoice) => (
        <>
          {columns[0].render?.(invoice)}
          <RefusalNote
            id={refusalId("table", invoice.invoice_id)}
            message={payment.refusal(invoice.invoice_id)}
          />
        </>
      ),
    },
    ...columns.slice(1),
  ];
  const quote = payment.quote;
  return (
    <div className="pt-4">
      <div className="relative mx-auto max-w-[1000px]">
        <button
          type="button"
          aria-label="Go back"
          onClick={payment.back}
          disabled={payment.busy || payment.processing}
          className="absolute left-0 top-0 z-10 p-2"
        >
          <ArrowLeft />
        </button>
        <div className="mx-auto max-w-[650px] pl-12 sm:pl-0">
          <HireWizardProgress
            showBack={false}
            steps={steps}
            activeStep={payment.step}
            onBack={payment.back}
            variant="contractor-updated"
          />
        </div>
      </div>
      <header className="mx-auto mb-8 max-w-[480px] text-center">
        <h1 className="h6 text-(--color-text-heading)">
          {titles[payment.step]}
        </h1>
        <p className="mt-3 body-sm text-(--color-text-caption)">
          {descriptions[payment.step]}
        </p>
      </header>
      {payment.step === 0 && (
        <>
          <BillPanel>
            <BillReadTable
              rows={payment.available}
              columns={selectionColumns}
              loading={payment.read.loading || payment.presetLoading}
              error={payment.read.error}
              onRetry={payment.read.reload}
              keyExtractor={(invoice) => invoice.invoice_id}
              emptyTitle="No invoices available"
              emptyDescription="Issued invoices ready for payment will appear here."
              renderMobileCard={(invoice) => (
                <div className="space-y-3 py-4">
                  <div className="flex items-center justify-between gap-4 body-sm">
                    <span>{invoice.number || "Not issued"}</span>
                    <span>{checkbox(invoice, "card")}</span>
                  </div>
                  <RefusalNote
                    id={refusalId("card", invoice.invoice_id)}
                    message={payment.refusal(invoice.invoice_id)}
                  />
                  <dl className="space-y-3">
                    {columns.slice(1).map((column, index) => (
                      <div
                        key={index}
                        className="flex justify-between gap-4 body-sm"
                      >
                        <dt className="text-(--color-text-caption)">
                          {column.header}
                        </dt>
                        <dd className="text-right">
                          {column.render?.(invoice)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {invoice.payment_channel === "payroll" && (
                    <p className="body-xs text-(--color-text-caption)">
                      Settled through payroll
                    </p>
                  )}
                </div>
              )}
            />
            {payment.read.data &&
              payment.read.data.pagination.total_pages > 1 && (
                <Pagination
                  currentPage={payment.page}
                  totalPages={payment.read.data.pagination.total_pages}
                  onPageChange={payment.setPage}
                />
              )}
          </BillPanel>
          <Button
            size="SMALL"
            className="mx-auto mt-10 min-w-52"
            disabled={
              !payment.selectedInvoices.length ||
              payment.read.loading ||
              payment.presetLoading
            }
            onClick={() => void payment.next()}
          >
            Continue
          </Button>
        </>
      )}
      {payment.step === 1 && (
        <BillPanel className="mx-auto max-w-[560px]">
          <h2 className="mb-6 body-sm-semibold">Choose your payment wallet</h2>
          {payment.walletsLoading ? (
            <div role="status" className="space-y-6">
              {[0, 1].map((row) => (
                <div
                  key={row}
                  className="h-24 animate-pulse rounded bg-[#EEEEF4]"
                />
              ))}
            </div>
          ) : payment.walletsError ? (
            <ReadError
              error={payment.walletsError}
              onRetry={payment.reloadWallets}
            />
          ) : payment.wallets.length ? (
            <fieldset
              className="space-y-6"
              aria-label="Payment wallet"
              disabled={payment.busy}
            >
              {payment.wallets.map((wallet) => (
                <label
                  key={wallet.account_id}
                  className="relative block cursor-pointer"
                >
                  <input
                    type="radio"
                    name="bill_payment_wallet"
                    value={wallet.account_id}
                    checked={payment.walletId === wallet.account_id}
                    onChange={() => payment.setWalletId(wallet.account_id)}
                    className="peer sr-only"
                  />
                  <div className="peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-text-active)">
                    <WalletCard
                      wallet={wallet}
                      selected={payment.walletId === wallet.account_id}
                    />
                  </div>
                </label>
              ))}
            </fieldset>
          ) : (
            <BillEmpty
              title="No eligible wallet"
              description={`You need an active ${payment.currency || "matching currency"} wallet to pay these invoices.`}
            />
          )}
          <Button
            size="SMALL"
            className="mt-8 w-full"
            disabled={!payment.wallet || payment.busy || payment.uncertain}
            onClick={() => void payment.next()}
          >
            {payment.busy ? "Checking payment..." : "Continue"}
          </Button>
        </BillPanel>
      )}
      {payment.step === 2 && quote && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]">
          <BillPanel className="min-w-0">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="body-md-medium">Selected invoices</h2>
              <p className="body-sm text-(--color-text-caption)">
                {plural(quote.invoices.length, "invoice")}
              </p>
            </div>
            <BillReadTable
              rows={quote.invoices}
              columns={columns}
              loading={false}
              onRetry={payment.read.reload}
              keyExtractor={(invoice) => invoice.invoice_id}
              emptyTitle="No invoices"
              emptyDescription="Select invoices to continue."
            />
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-(--color-secondary) pt-6 body-sm">
              <span className="text-(--color-text-caption)">
                All amounts in {quote.wallet.currency}
              </span>
              <strong>{billMoney(quote.total, quote.wallet.currency)}</strong>
            </div>
          </BillPanel>
          <BillPanel>
            <h2 className="mb-6 body-md-medium">Payment summary</h2>
            <p className="mb-3 body-sm text-(--color-text-caption)">
              Paying from
            </p>
            <WalletCard wallet={quote.wallet} selected summary />
            <dl className="my-6 space-y-5 body-sm">
              {[
                ["Selected invoices", plural(quote.invoices.length, "invoice")],
                [
                  "Invoice total",
                  billMoney(quote.total, quote.wallet.currency),
                ],
                ["Fees", billMoney(quote.fees, quote.wallet.currency)],
                [
                  "Total payment",
                  billMoney(quote.total_debit, quote.wallet.currency),
                ],
                [
                  "Balance after payment",
                  billMoney(quote.balance_after, quote.wallet.currency),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-(--color-secondary) pb-5"
                >
                  <dt
                    className={
                      label === "Total payment"
                        ? "font-medium"
                        : "text-(--color-text-caption)"
                    }
                  >
                    {label}
                  </dt>
                  <dd
                    className={
                      label === "Total payment"
                        ? "body-lg-semibold text-(--color-text-active)"
                        : ""
                    }
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mb-5 body-sm text-(--color-text-caption)">
              By confirming, you authorize a payment of{" "}
              {billMoney(quote.total_debit, quote.wallet.currency)} from your{" "}
              {quote.wallet.currency} wallet for{" "}
              {quote.invoices.length === 1
                ? "this invoice"
                : `these ${plural(quote.invoices.length, "invoice")}`}
              .
            </p>
            <Button
              className="w-full"
              disabled={payment.busy || payment.uncertain}
              onClick={payment.requestOtp}
            >
              Confirm payment
            </Button>
            <Button
              color="WHITE"
              className="mt-4 w-full"
              disabled={payment.busy}
              onClick={payment.back}
            >
              Back
            </Button>
          </BillPanel>
        </div>
      )}
      {payment.error && (
        <p
          role="alert"
          className="mx-auto mt-5 max-w-[560px] whitespace-pre-line text-center body-sm text-(--color-text-error)"
        >
          {payment.error}
        </p>
      )}
      {payment.uncertain && (
        <Button size="SMALL" className="mx-auto mt-5" onClick={payment.finish}>
          Check Payments
        </Button>
      )}
      {payment.otpOpen && (
        <BillPaymentOtp
          processing={payment.processing}
          onCancel={payment.cancelOtp}
          onConfirm={payment.confirm}
          onResend={payment.resend}
        />
      )}
      <ProcessingModal
        isOpen={payment.processing}
        title="Processing Transaction"
        message="Please wait while we process your transaction"
      />
      <Modal
        isOpen={!!payment.result}
        onClose={payment.finish}
        closeOnOutsideClick={false}
        className="max-w-sm"
      >
        {payment.result &&
          (payment.result.failed_count ? (
            <div className="p-8">
              <h2 className="body-lg-semibold">
                {payment.result.paid_count
                  ? "Some payments could not be submitted"
                  : "Payments could not be submitted"}
              </h2>
              <p className="my-5 body-sm">
                {payment.result.paid_count} submitted,{" "}
                {payment.result.failed_count} failed.
              </p>
              <ul className="mb-6 space-y-3 body-xs">
                {payment.result.invoices
                  .filter((invoice) => !invoice.outcome.ok)
                  .map((invoice) => (
                    <li key={invoice.invoice_id}>
                      {invoice.number}:{" "}
                      {invoice.outcome.reason ||
                        invoice.payment.failure_reason ||
                        "Payment failed"}
                    </li>
                  ))}
              </ul>
              <Button size="SMALL" className="w-full" onClick={payment.finish}>
                View Payments
              </Button>
            </div>
          ) : (
            <SuccessModal
              isOpen
              title="Transaction Submitted"
              message="Your transaction has been received and is being processed. We'll notify you once it's complete."
              onClose={payment.finish}
            />
          ))}
      </Modal>
    </div>
  );
}
