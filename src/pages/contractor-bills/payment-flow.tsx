import { ArrowLeft } from "@/components/shared/icons";
import { createPortal } from "react-dom";
import { balanceAfterPayment } from "./payment-calculations";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import ProcessingModal from "@/components/shared/processing-modal";
import { Table, type Column } from "@/components/shared/table";
import HireWizardProgress from "@/pages/teams/common/hire-wizard-progress";
import { BillPanel, CurrencyFlag, Status } from "./components";
import { date, dollars, walletMoney } from "./formatters";
import { useBillPayment } from "./use-bill-payment";
import BillPaymentOtp from "./payment-otp-dialog";
import type { BillInvoice, BillWallet } from "./types";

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
  wallet: BillWallet;
  selected: boolean;
  summary?: boolean;
}) {
  return (
    <div
      className={`rounded-[3px] border p-4 text-left ${selected ? "border-(--color-text-active)" : "border-(--color-primary)"}`}
    >
      <p className="flex flex-wrap items-center gap-2 body-sm">
        <CurrencyFlag currency={wallet.currency} />
        {wallet.name} ({wallet.currency})
        <span className="ml-2 rounded bg-(--color-surface-success) px-2 py-1 body-xs text-(--color-text-success)">
          {wallet.active ? "Active" : "Inactive"}
        </span>
      </p>
      <p
        className={`mt-4 text-(--color-text-caption) ${summary ? "body-sm" : "body-xs"}`}
      >
        Available Balance:{" "}
        <span
          className={`${summary ? "mt-2 block body-lg-semibold" : "ml-2 body-xs-medium"} text-(--color-text-active)`}
        >
          {walletMoney(wallet.balance, wallet.currency)}
        </span>
      </p>
    </div>
  );
}

export default function BillPaymentFlow() {
  const payment = useBillPayment();
  const columns: Column<BillInvoice>[] = [
    { header: "Invoice ID", accessor: "id" },
    { header: "Contractor", accessor: "contractor" },
    { header: "Due Date", render: (invoice) => date(invoice.dueDate) },
    { header: "Amount", render: (invoice) => dollars(invoice.amount, 0) },
    {
      header: "Status",
      render: (invoice) => <Status value={invoice.status} />,
    },
  ];
  const allSelectable = payment.available.filter(
    (invoice) => invoice.status !== "Paid",
  );
  const selectionColumns: Column<BillInvoice>[] = [
    {
      header: (
        <input
          type="checkbox"
          aria-label="Select all invoices"
          checked={
            allSelectable.length > 0 &&
            allSelectable.every((invoice) =>
              payment.selectedIds.includes(invoice.id),
            )
          }
          ref={(element) => {
            if (element)
              element.indeterminate =
                allSelectable.some((invoice) =>
                  payment.selectedIds.includes(invoice.id),
                ) &&
                !allSelectable.every((invoice) =>
                  payment.selectedIds.includes(invoice.id),
                );
          }}
          onChange={payment.selectAll}
          className="mx-auto block size-4 cursor-pointer accent-(--color-text-active)"
        />
      ),
      render: (invoice) => (
        <input
          type="checkbox"
          aria-label={`Select ${invoice.id}`}
          checked={payment.selectedIds.includes(invoice.id)}
          disabled={invoice.status === "Paid"}
          onChange={() => payment.select(invoice.id)}
          className="mx-auto block size-4 cursor-pointer accent-(--color-text-active)"
        />
      ),
    },
    ...columns,
  ];
  return (
    <div className="pt-4">
      <div className="relative mx-auto max-w-[1000px]">
        <button
          type="button"
          aria-label="Go back"
          onClick={payment.back}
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
            <Table
              data={payment.available}
              columns={selectionColumns}
              keyExtractor={(invoice) => invoice.id}
              className="[&_table]:border-spacing-y-0 [&_td]:px-4 [&_td]:py-4 [&_th]:px-4 [&_th]:py-3 [&_th:first-child]:w-12 [&_td:first-child]:align-middle [&_th:first-child]:align-middle"
            />
          </BillPanel>
          <Button
            size="SMALL"
            className="mx-auto mt-10 min-w-52"
            disabled={!payment.selectedInvoices.length}
            onClick={payment.next}
          >
            Continue
          </Button>
        </>
      )}
      {payment.step === 1 && (
        <BillPanel className="mx-auto max-w-[560px]">
          <h2 className="mb-6 body-sm-semibold">Choose your payment wallet</h2>
          <fieldset className="space-y-6" aria-label="Payment wallet">
            {payment.wallets.map((wallet) => (
              <label key={wallet.id} className="relative block cursor-pointer">
                <input
                  type="radio"
                  name="bill_payment_wallet"
                  value={wallet.id}
                  checked={payment.walletId === wallet.id}
                  onChange={() => payment.setWalletId(wallet.id)}
                  className="peer sr-only"
                />
                <div className="peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-text-active)">
                  <WalletCard
                    wallet={wallet}
                    selected={payment.walletId === wallet.id}
                  />
                </div>
              </label>
            ))}
          </fieldset>
          <Button size="SMALL" className="mt-8 w-full" onClick={payment.next}>
            Continue
          </Button>
        </BillPanel>
      )}
      {payment.step === 2 && payment.wallet && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]">
          <BillPanel>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="body-md-medium">Selected invoices</h2>
              <p className="body-sm text-(--color-text-caption)">
                {payment.selectedInvoices.length} invoices
              </p>
            </div>
            <Table
              data={payment.selectedInvoices}
              columns={columns}
              keyExtractor={(invoice) => invoice.id}
              className="[&_table]:border-spacing-y-0 [&_td]:px-3 [&_td]:py-5 [&_th]:px-3 [&_th]:py-4"
            />
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-(--color-secondary) pt-6 body-sm">
              <span className="text-(--color-text-caption)">
                All amounts in {payment.currency}
              </span>
              <strong>{walletMoney(payment.total, payment.currency)}</strong>
            </div>
          </BillPanel>
          <BillPanel>
            <h2 className="mb-6 body-md-medium">Payment summary</h2>
            <p className="mb-3 body-sm text-(--color-text-caption)">
              Paying from
            </p>
            <WalletCard wallet={payment.wallet} selected summary />
            <dl className="my-6 space-y-5 body-sm">
              <div className="flex justify-between gap-4 border-b border-(--color-secondary) pb-5">
                <dt className="text-(--color-text-caption)">
                  Selected invoices
                </dt>
                <dd>{payment.selectedInvoices.length} invoices</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium">Total payment</dt>
                <dd className="body-lg-semibold text-(--color-text-active)">
                  {walletMoney(payment.total, payment.wallet.currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-(--color-secondary) pb-5">
                <dt className="text-(--color-text-caption)">
                  Balance after payment
                </dt>
                <dd>
                  {walletMoney(
                    balanceAfterPayment(payment.wallet.balance, payment.total),
                    payment.wallet.currency,
                  )}
                </dd>
              </div>
            </dl>
            <p className="mb-5 body-sm text-(--color-text-caption)">
              By confirming, you authorize a payment of{" "}
              {walletMoney(payment.total, payment.wallet.currency)} from your{" "}
              {payment.wallet.currency} wallet for these{" "}
              {payment.selectedInvoices.length} invoices.
            </p>
            <Button
              size="SMALL"
              className="w-full"
              disabled={payment.busy}
              onClick={payment.requestOtp}
            >
              Confirm payment
            </Button>
            <Button
              size="SMALL"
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
          className="mx-auto mt-5 max-w-[560px] text-center body-sm text-(--color-text-error)"
        >
          {payment.error}
        </p>
      )}
      {payment.token && (
        <BillPaymentOtp
          processing={payment.processing}
          onCancel={payment.cancelOtp}
          onConfirm={payment.confirm}
          onResend={payment.resend}
        />
      )}
      {payment.processing &&
        createPortal(
          <div className="[&>div]:backdrop-blur-sm">
            <ProcessingModal
              isOpen={payment.processing}
              title="Processing Transaction"
              message="Please wait while we process your transaction"
            />
          </div>,
          document.body,
        )}
      <Modal
        isOpen={payment.submitted}
        onClose={payment.finish}
        closeOnOutsideClick={false}
        className="max-w-[360px] rounded-[3px]"
      >
        <SuccessModal
          isOpen
          title="Transaction Submitted"
          message="Your transaction has been received and is being processed. You don't need to do anything else - We'll notify you once it's complete."
          onClose={payment.finish}
          className="[&_.w-45]:size-36 [&_.w-35]:size-32 [&_.w-25]:size-28 [&_.w-15]:size-14 [&_.shadow-lg]:shadow-none [&_.shadow-lg]:border [&_.shadow-lg]:border-(--color-primary) [&_.shadow-sm]:shadow-none [&_svg]:size-7"
        />
      </Modal>
    </div>
  );
}
