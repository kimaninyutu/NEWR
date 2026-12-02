import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import { Pagination } from "@/components/shared/pagination";
import { SearchIcon } from "@/components/shared/icons";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import { plural } from "@/utils/lib/plural";
import { contractorBillsService } from "@/api/services/contractor-bills.service";
import { walletService } from "@/api/services/wallet.service";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type {
  ContractorPayments,
  ContractorPayment,
} from "@/utils/lib/types/contractor-bills.types";
import BillStats from "./bill-stats";
import PaymentsTable from "./payments-table";
import {
  BackButton,
  BillConfirm,
  BillPanel,
  Status,
} from "../shared/components";
import { StatusFilter } from "@/components/shared/status-filter";
import { ReadError } from "@/components/shared/read-error";
import {
  billDate,
  billMoney,
  billLabel,
  contractorName,
} from "../shared/read-formatters";
import { useContractorRead } from "../shared/use-contractor-read";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import { billsRoutes } from "../routes";
import { apiError } from "@/api/hooks/api-error";
import { cyclePeriod, useInvoiceCycle } from "../invoice-cycle/invoice-cycle";
import type { GeneratedState } from "../invoice-cycle/generate-invoices-page";
import { LoadingState } from "@/components/shared/rolla-loader";

export default function BillsPayments() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(search.trim());
  const read = useContractorRead<ContractorPayments>("payments", {
    search: debounced || undefined,
    status: status || undefined,
    page,
    limit: 20,
  });
  return (
    <div className="space-y-6">
      <BillStats summary={read.data?.summary} loading={read.loading} />
      <InvoiceCycleCard
        due={read.data?.summary.due}
        dueLoading={read.loading}
      />
      <BillPanel>
        <h2 className="mb-5 body-sm-medium">Payments</h2>
        <div className="mb-6 flex flex-wrap items-center gap-6">
          <div className="w-full max-w-[360px]">
            <Input
              name="payment_search"
              aria-label="Search payments"
              placeholder="Search contractor or invoice number"
              icon={<SearchIcon />}
              iconClassName="left-3 pointer-events-none [&_svg]:size-4"
              className="h-9 py-0 pl-9 pr-3 body-xs"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <StatusFilter
            id="bill-payment-filter"
            label="Payment status"
            options={["", "pending", "processing", "failed", "completed"].map(
              (value) => ({
                value,
                label: value ? billLabel(value) : "All statuses",
              }),
            )}
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            buttonLabel={(selected) =>
              selected ? `Filter: ${selected.label}` : "Filter"
            }
          />
        </div>
        <PaymentsTable
          payments={read.data?.payments ?? []}
          loading={read.loading || debounced !== search.trim()}
          error={read.error}
          onRetry={read.reload}
        />
        {read.data && read.data.pagination.total_pages > 1 && (
          <Pagination
            currentPage={read.data.pagination.page}
            totalPages={read.data.pagination.total_pages}
            onPageChange={setPage}
          />
        )}
      </BillPanel>
    </div>
  );
}
// Without a cycle to show (no cycle invoice yet, or the cycle could not be
// read) the card falls back to the invoices due, so Pay is always reachable.
function InvoiceCycleCard({
  due,
  dueLoading,
}: {
  due?: ContractorPayments["summary"]["due"];
  dueLoading: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { cycle, loading: cycleLoading } = useInvoiceCycle();
  // With no cycle the card shows the invoices due, so wait for those too.
  const loading = cycleLoading || (!cycle && dueLoading);
  const canPay = !!due?.count;
  const generated =
    (location.state as GeneratedState | null)?.generated ?? 0;
  const closeGenerated = () =>
    navigate(location.pathname, { replace: true, state: null });
  return (
    <>
      <BillPanel className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="body-sm-medium">
            {loading || cycle ? "Invoice cycle" : "Payment Due"}
          </h2>
          {loading ? (
            <div role="status" aria-busy="true" className="mt-3 space-y-3">
              <span className="sr-only">Loading invoice cycle</span>
              <div className="h-7 w-48 animate-pulse rounded bg-[#EEEEF4]" />
              <div className="h-4 w-72 animate-pulse rounded bg-[#EEEEF4]" />
            </div>
          ) : !cycle ? (
            due?.count ? (
              <>
                <p className="my-3 h6">
                  {due.count} Invoice{due.count === 1 ? "" : "s"}
                </p>
                <p className="body-xs text-(--color-text-body)">
                  {due.overdue
                    ? `${due.overdue} overdue`
                    : "Review your invoices before making a payment."}
                </p>
              </>
            ) : (
              <>
                <p className="my-3 h6">No invoices yet</p>
                <p className="body-xs text-(--color-text-body)">
                  Invoices appear here when a cycle ends. To bill sooner,
                  prepare the current cycle from Generate Invoices.
                </p>
              </>
            )
          ) : cycle.generated ? (
            <>
              <p className="my-3 h6">
                {cycle.invoice_count} Invoice
                {cycle.invoice_count === 1 ? "" : "s"}
              </p>
              <p className="body-xs text-(--color-text-body)">
                Invoices for {cyclePeriod(cycle)} are ready to review and pay.
              </p>
            </>
          ) : (
            <>
              <p className="my-3 h6">{cyclePeriod(cycle)}</p>
              <p className="body-xs text-(--color-text-body)">
                This cycle&apos;s invoices haven&apos;t been generated yet.{" "}
                {cycle.active_contractors === 1
                  ? "Generate it for the 1 active contractor."
                  : `Generate them for all ${cycle.active_contractors} active contractors.`}
              </p>
            </>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Button
            size="SMALL"
            className="min-w-48"
            onClick={() => navigate(billsRoutes.generate)}
          >
            Generate Invoices
          </Button>
          <Button
            size="SMALL"
            className="min-w-36"
            disabled={loading || !canPay}
            onClick={() => navigate(billsRoutes.pay)}
          >
            Pay
          </Button>
        </div>
      </BillPanel>
      <Modal isOpen={!!generated} onClose={closeGenerated} className="max-w-sm">
        <SuccessModal
          isOpen
          title={`${plural(generated, "invoice")} generated`}
          message={
            cycle
              ? `Invoices for ${cyclePeriod(cycle)} were created for ${generated === cycle.active_contractors && generated > 1 ? "all " : ""}${plural(generated, "active contractor")}. You can now review and pay them.`
              : "The cycle's invoices were created. You can now review and pay them."
          }
          onClose={closeGenerated}
        />
      </Modal>
    </>
  );
}
export function BillPaymentDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const read = useContractorRead<{ payment: ContractorPayment }>(
    `payments/${encodeURIComponent(id)}`,
  );
  const mutation = useGuardedMutation();
  const [success, setSuccess] = useState(false);
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [receiptError, setReceiptError] = useState("");
  const payment = read.data?.payment;
  // A failed retry usually returns the reason already shown as failure_reason,
  // so only show the lines that add something new. If nothing new is left,
  // still confirm the retry ran and failed.
  const shownReason = payment?.failure_reason?.trim() ?? "";
  const newRetryLines = (mutation.error ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && line !== shownReason)
    .join("\n");
  const retryError =
    newRetryLines ||
    (mutation.error ? "Retry failed. The reason is shown above." : "");
  const [confirmRetry, setConfirmRetry] = useState(false);
  const [retryWallets, setRetryWallets] = useState<{
    wallets: WalletData[];
    error?: string;
  }>();
  const [retryWalletId, setRetryWalletId] = useState("");
  const businessId = read.businessId;
  const paymentCurrency = payment?.currency;
  const originalWalletId = payment?.wallet?.account_id ?? "";
  // Retry stays on the original wallet and returns 422 if it is no longer
  // active, so load the alternatives in the payment currency to choose from.
  useEffect(() => {
    if (!confirmRetry || !businessId || !paymentCurrency) return;
    let cancelled = false;
    walletService.listWallets(undefined, businessId).then(
      ({ data }) => {
        if (cancelled) return;
        const wallets = data.data.filter(
          (wallet) =>
            wallet.currency === paymentCurrency && wallet.status === "active",
        );
        setRetryWallets({ wallets });
        setRetryWalletId(
          wallets.some((wallet) => wallet.account_id === originalWalletId)
            ? originalWalletId
            : "",
        );
      },
      (failure) => {
        if (!cancelled)
          setRetryWallets({ wallets: [], error: apiError(failure) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [confirmRetry, businessId, paymentCurrency, originalWalletId]);
  // A payment that failed before its payout was created has no wallet on
  // record; leaving the choice empty lets the backend use the business's
  // wallet in the invoice currency.
  const retryNeedsWallet = !!payment?.wallet && !retryWalletId;
  const retry = () =>
    void mutation.run(
      () =>
        contractorBillsService.post<{
          payment: ContractorPayment;
        }>(
          `payments/${encodeURIComponent(id)}/retry`,
          retryWalletId ? { wallet_account_id: retryWalletId } : {},
          read.businessId!,
        ),
      () => {
        setConfirmRetry(false);
        read.reload();
        setSuccess(true);
      },
    );
  const downloadReceipt = async () => {
    if (receiptBusy || !read.businessId) return;
    setReceiptBusy(true);
    setReceiptError("");
    try {
      const response = await contractorBillsService.read<{ url: string }>(
        `payments/${encodeURIComponent(id)}/receipt`,
        read.businessId,
      );
      const link = document.createElement("a");
      link.href = response.data.data.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();
    } catch (failure) {
      setReceiptError(apiError(failure));
    } finally {
      setReceiptBusy(false);
    }
  };
  return (
    <>
      <BackButton onClick={() => navigate(billsRoutes.payments)} />
      <BillPanel className="mx-auto max-w-[960px]">
        {read.loading ? (
          <LoadingState label="Loading payment" className="min-h-64" />
        ) : read.error || !payment ? (
          <ReadError
            error={read.error || "Payment not found"}
            onRetry={read.reload}
          />
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-(--color-secondary) pb-5">
              <h1 className="body-md-medium">Payment details</h1>
              <span
                className={
                  payment.status === "completed"
                    ? "rounded bg-(--color-surface-success) px-3 py-1 body-xs"
                    : "body-xs"
                }
              >
                <span className="inline-flex items-center gap-2">
                  {payment.status === "completed" && (
                    <svg
                      width="13"
                      height="10"
                      viewBox="0 0 13 10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M11.5655 0.900391L4.2329 8.23319L0.899902 4.9001"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        stroke="#078900"
                      />
                    </svg>
                  )}
                  <Status
                    value={
                      payment.status === "completed"
                        ? "Paid"
                        : billLabel(payment.status)
                    }
                  />
                </span>
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-6 border-b border-(--color-secondary) py-6">
              <div>
                <p className="body-xs text-(--color-text-caption)">
                  Contractor
                </p>
                <p className="mt-2 body-lg-semibold">
                  {contractorName(payment.contractor)}
                </p>
              </div>
              <div className="text-right">
                <p className="body-xs text-(--color-text-caption)">
                  {payment.status === "completed" ? "Amount paid" : "Amount"}
                </p>
                <p className="mt-2 body-lg-semibold text-(--color-text-active)">
                  {billMoney(payment.amount, payment.currency)}
                </p>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-2">
              {[
                ["Reference", payment.reference || "-"],
                ["Invoice number", payment.number],
                ["Payment date", billDate(payment.paid_at)],
                ["Payment method", payment.method_label || "-"],
                [
                  "Wallet",
                  payment.wallet ? `${payment.wallet.currency} wallet` : "-",
                ],
                ["Transaction ID", payment.transaction_id || "-"],
                ["Provider reference", payment.provider_reference || "-"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="body-xs text-(--color-text-caption)">
                    {label}
                  </dt>
                  <dd className="mt-2 break-words body-sm-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {payment.failure_reason && (
              <p className="mt-6 body-sm text-(--color-text-error)">
                {payment.failure_reason}
              </p>
            )}
            {retryError && (
              <p
                role="alert"
                className="mt-6 whitespace-pre-line body-xs text-(--color-text-error)"
              >
                {retryError}
              </p>
            )}
            {receiptError && (
              <p
                role="alert"
                className="mt-6 body-xs text-(--color-text-error)"
              >
                {receiptError}
              </p>
            )}
            {payment.status === "completed" && (
              <Button
                size="SMALL"
                className="mt-6 mr-4"
                disabled={receiptBusy}
                onClick={() => void downloadReceipt()}
              >
                {receiptBusy ? "Preparing..." : "Download receipt"}
              </Button>
            )}
            {payment.status === "failed" && (
              <Button
                size="SMALL"
                className="mt-6 mr-4"
                disabled={mutation.busy || mutation.uncertain}
                onClick={() => {
                  mutation.setError("");
                  setRetryWallets(undefined);
                  setConfirmRetry(true);
                }}
              >
                Retry payment
              </Button>
            )}
            <Button
              size="SMALL"
              color="WHITE"
              className="mt-6"
              disabled={mutation.busy}
              onClick={() => {
                // Re-read the payment; that resolves an unknown outcome, so
                // Retry is usable again if it is still failed.
                mutation.reset();
                read.reload();
              }}
            >
              Refresh status
            </Button>
          </>
        )}
      </BillPanel>
      {confirmRetry && payment && (
        <BillConfirm
          title="Retry payment"
          details={[
            ["Contractor", contractorName(payment.contractor)],
            ["Invoice number", payment.number],
            ["Amount", billMoney(payment.amount, payment.currency)],
          ]}
          confirmLabel="Retry payment"
          busyLabel="Retrying..."
          busy={mutation.busy}
          confirmDisabled={
            mutation.uncertain ||
            !retryWallets ||
            !retryWallets.wallets.length ||
            retryNeedsWallet
          }
          error={mutation.error || retryWallets?.error}
          onClose={() => setConfirmRetry(false)}
          onConfirm={retry}
        >
          {!retryWallets ? (
            <LoadingState label="Loading wallets" size={48} className="py-6" />
          ) : (
            <>
              <p className="mb-4">
                {payment.wallet
                  ? retryWallets.wallets.some(
                      (wallet) => wallet.account_id === originalWalletId,
                    )
                    ? "The payment is sent again from the wallet used for the original payment, without a new code. You can choose another wallet."
                    : "The wallet used for the original payment is no longer active. Choose another wallet to retry."
                  : `The payment is sent again from your ${payment.currency} wallet, without a new code.`}
              </p>
              {retryWallets.wallets.length ? (
                <Select
                  name="retry_wallet"
                  label="Wallet"
                  placeholder="Choose a wallet"
                  disabled={mutation.busy}
                  options={[
                    ...(payment.wallet
                      ? []
                      : [
                          {
                            value: "",
                            label: `Default ${payment.currency} wallet`,
                          },
                        ]),
                    ...retryWallets.wallets.map((wallet) => ({
                      value: wallet.account_id,
                      label: `${wallet.currency} wallet · ${billMoney(wallet.balance, wallet.currency)}${wallet.account_id === originalWalletId ? " (original)" : ""}`,
                    })),
                  ]}
                  value={retryWalletId}
                  onChange={(event) => {
                    setRetryWalletId(event.target.value);
                    mutation.setError("");
                  }}
                />
              ) : (
                !retryWallets.error && (
                  <p className="text-(--color-text-error)">
                    You need an active {payment.currency} wallet to retry this
                    payment.
                  </p>
                )
              )}
            </>
          )}
        </BillConfirm>
      )}
      <Modal
        isOpen={success}
        onClose={() => setSuccess(false)}
        className="max-w-sm"
      >
        <SuccessModal
          isOpen
          title="Payment Submitted"
          message="Your payment retry was submitted for processing."
          onClose={() => setSuccess(false)}
        />
      </Modal>
    </>
  );
}
