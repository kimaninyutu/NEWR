import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import type { Column } from "@/components/shared/table";
import {
  TrashIcon,
  EyeIcon,
  DownloadDocsIcon,
} from "@/components/shared/icons";
import { initials } from "@/utils/utils";
import {
  contractorBillsService,
  billHireResource,
} from "@/api/services/contractor-bills.service";
import type {
  ContractorDetail,
  ContractorInvoice,
  ContractorItem,
} from "@/utils/lib/types/contractor-bills.types";
import {
  BillConfirm,
  BillPanel,
  RowMenu,
  Status,
  TextAction,
} from "./components";
import { BillEmpty, BillReadError, BillReadTable } from "./read-components";
import {
  billDate,
  billMoney,
  billLabel,
  contractorName,
} from "./read-formatters";
import { useContractorRead } from "./use-contractor-read";
import { billError } from "./bill-error";
import { useBillMutation } from "./use-bill-mutation";
import BillItemForm, { type BillItemFormMode } from "./bill-item-form";
import { InvoiceItemDialog, RejectInvoiceItem } from "./invoice-item-dialog";
import BillInvoicePreview from "./invoice-preview";
import { billsRoutes, billContractPath } from "./routes";

export default function BillContractDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const read = useContractorRead<ContractorDetail>(
    billHireResource(id, "contract"),
  );
  const mutation = useBillMutation();
  const [form, setForm] = useState<BillItemFormMode>();
  const [tab, setTab] = useState("pending");
  const [selected, setSelected] = useState<ContractorItem>();
  const [decision, setDecision] = useState<"reject" | "remove">();
  const [success, setSuccess] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [preview, setPreview] = useState<string>();
  const [confirmFinalize, setConfirmFinalize] = useState(false);
  const [cancelling, setCancelling] = useState<ContractorInvoice>();
  const contract = read.data;
  const invoice = contract?.current_cycle;
  const items = invoice?.items ?? [];
  const canEdit = invoice?.status === "open";
  const isTask =
    contract?.details.compensation.contract_type === "pay_as_you_go";
  const canAdd =
    contract?.contract_status === "active" &&
    canEdit &&
    (!isTask || contract?.work_submitters.client);
  const closeItem = () => {
    setSelected(undefined);
    setDecision(undefined);
    read.reload();
  };
  const post = async <T,>(resource: string, body: unknown = {}) => {
    if (!read.businessId) throw new Error("Select a business first.");
    return (
      await contractorBillsService.post<T>(
        billHireResource(id, resource),
        body,
        read.businessId,
      )
    ).data.data;
  };
  const decide = async (
    item: ContractorItem,
    value: "approved" | "rejected",
    note?: string,
  ) => {
    await post(
      `invoices/${encodeURIComponent(item.invoice_id)}/items/${encodeURIComponent(item.item_id)}/decide`,
      { decision: value, ...(note ? { note } : {}) },
    );
    closeItem();
    setSuccess(
      value === "approved" ? "Invoice Item Approved" : "Invoice Item Rejected",
    );
  };
  const pay = (value: ContractorInvoice) =>
    navigate(billsRoutes.pay, {
      state: {
        invoiceIds: [value.invoice_id],
        hireId: id,
        returnTo: billContractPath(id),
      },
    });
  const download = async (value: ContractorInvoice) => {
    setDownloadError("");
    try {
      const response = await contractorBillsService.read<{ url: string }>(
        billHireResource(
          id,
          `invoices/${encodeURIComponent(value.invoice_id)}/pdf`,
        ),
        read.businessId!,
      );
      const link = document.createElement("a");
      link.href = response.data.data.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();
    } catch (failure) {
      setDownloadError(billError(failure));
    }
  };
  // Only an unpaid one-off with no payment on its way can be withdrawn; the
  // backend answers 409 otherwise, including for cycle invoices.
  const canCancel = (value: ContractorInvoice) =>
    value.kind === "one_off" &&
    value.status === "issued" &&
    (!value.payment.status || value.payment.status === "failed");
  const columns: Column<ContractorInvoice>[] = [
    { header: "Invoice ID", render: (value) => value.number || "Not issued" },
    {
      header: "Payment Period",
      render: (value) =>
        `${billDate(value.period_start)} - ${billDate(value.period_end)}`,
    },
    {
      header: "Status",
      render: (value) => <Status value={billLabel(value.display_status)} />,
    },
    {
      header: "",
      render: (value) => (
        <RowMenu
          label={`Actions for ${value.number || "invoice"}`}
          actions={[
            {
              label: "View Invoice",
              icon: <EyeIcon />,
              onClick: () => setPreview(value.invoice_id),
            },
            {
              label: "Download Invoice",
              icon: <DownloadDocsIcon />,
              onClick: () => download(value),
            },
            ...(canCancel(value)
              ? [
                  {
                    label: "Cancel Invoice",
                    icon: <TrashIcon />,
                    onClick: () => {
                      mutation.setError("");
                      setCancelling(value);
                    },
                  },
                ]
              : []),
          ]}
        />
      ),
    },
  ];
  if (read.loading)
    return (
      <BillPanel>
        <div role="status" aria-busy="true" className="space-y-6">
          <span className="sr-only">Loading contract</span>
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-16 animate-pulse rounded bg-[#EEEEF4]"
            />
          ))}
        </div>
      </BillPanel>
    );
  if (read.error || !contract)
    return (
      <BillPanel>
        <BillReadError
          error={read.error || "Contract not found"}
          onRetry={read.reload}
        />
        <Link
          to={billsRoutes.contracts}
          className="body-sm text-(--color-text-active)"
        >
          Back to contracts
        </Link>
      </BillPanel>
    );
  return (
    <>
      <div className="mb-9 flex items-center gap-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--color-secondary) body-md-medium">
          {initials(contract.contractor.full_name)}
        </span>
        <div>
          <h1 className="body-md-semibold">
            {contractorName(contract.contractor)}
          </h1>
          <p className="mt-1 body-xs">{contract.contractor.job_title}</p>
        </div>
        <div className="ml-4">
          <p className="flex items-center gap-2 body-xs">
            <span
              className={`size-2 rounded-full ${contract.contract_status === "active" ? "bg-(--color-success)" : "bg-(--color-text-disabled)"}`}
            />
            {billLabel(contract.contract_status)}
          </p>
          <p className="mt-2 body-xs">
            {isTask ? "Pay as you go" : "Fixed Contract"}
          </p>
        </div>
      </div>
      {downloadError && (
        <p role="alert" className="mb-4 body-xs text-(--color-text-error)">
          {downloadError}
        </p>
      )}
      {mutation.error && (
        <BillPanel className="mb-6">
          <p
            role="alert"
            className="whitespace-pre-line body-xs text-(--color-text-error)"
          >
            {mutation.error}
          </p>
          {mutation.uncertain && (
            <Button
              size="SMALL"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Refresh status
            </Button>
          )}
        </BillPanel>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <BillPanel>
          {isTask && (
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="body-sm-medium">Submit task</h2>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Submit task to the invoice details below
                </p>
              </div>
              <Button
                size="SMALL"
                color="WHITE"
                className="shrink-0 px-2 py-1 body-xs"
                disabled={!canAdd || mutation.busy}
                onClick={() => setForm("task")}
              >
                Add task
              </Button>
            </div>
          )}
          {invoice ? (
            <>
              <div className="border border-(--color-secondary) p-5">
                <h2 className="body-sm">Total Amount</h2>
                <p className="my-2 h5 text-(--color-text-active)">
                  {billMoney(invoice.total, invoice.currency)}
                </p>
                <p className="mb-4 body-xs text-(--color-text-caption)">
                  Payment Due on {billDate(invoice.due_date)}
                </p>
                {contract.payment_channel === "payroll" && (
                  <p className="mb-4 body-xs text-(--color-text-caption)">
                    This invoice is settled through payroll.
                  </p>
                )}
                <Button
                  size="SMALL"
                  className="w-full"
                  disabled={
                    !canEdit ||
                    mutation.busy ||
                    mutation.uncertain ||
                    Number(invoice.total) <= 0 ||
                    invoice.pending_items > 0
                  }
                  onClick={() => {
                    mutation.setError("");
                    setConfirmFinalize(true);
                  }}
                >
                  {mutation.busy
                    ? "Finalizing..."
                    : contract.payment_channel === "payroll"
                      ? "Finalize invoice"
                      : "Finalize invoice and pay"}
                </Button>
                {invoice.pending_items > 0 && (
                  <p className="mt-3 body-xs text-(--color-text-caption)">
                    Review pending items before finalizing.
                  </p>
                )}
              </div>
              <div className="mb-2 mt-5 flex items-center justify-between gap-4">
                <h2 className="body-sm-medium">Invoice Details</h2>
                <Button
                  size="SMALL"
                  color="WHITE"
                  className="px-2 py-1 body-xs"
                  disabled={!canAdd || mutation.busy}
                  onClick={() => setForm(isTask ? "task" : "adjustment")}
                >
                  Adjust Invoice
                </Button>
              </div>
              <p className="mb-4 body-xs text-(--color-text-caption)">
                Add or remove extra items to the list
              </p>
              <div className="mb-5 flex items-center justify-between gap-4 rounded bg-(--color-secondary)/30 p-4 body-xs">
                <div>
                  <p>
                    {billDate(invoice.period_start)} -{" "}
                    {billDate(invoice.period_end)}
                  </p>
                  <p className="mt-2 text-(--color-text-caption)">
                    {items.filter((item) => item.status === "approved").length +
                      (Number(invoice.base_amount) > 0 ? 1 : 0)}{" "}
                    items
                  </p>
                </div>
                <div className="text-right">
                  {/* The PDF only exists once the cycle ends (409 while open). */}
                  {invoice.status !== "open" && (
                    <TextAction onClick={() => setPreview(invoice.invoice_id)}>
                      View
                    </TextAction>
                  )}
                  <p className="mt-2 body-xs text-(--color-text-caption)">
                    {billLabel(invoice.display_status)}
                  </p>
                </div>
              </div>
              {Number(invoice.base_amount) > 0 && (
                <div className="mb-4 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs">
                  <div>
                    <p>
                      {billLabel(contract.details.compensation.pay_frequency)}{" "}
                      payment
                    </p>
                    <p className="mt-1 text-(--color-text-caption)">
                      Fixed Rate
                    </p>
                  </div>
                  <p>{billMoney(invoice.base_amount, invoice.currency)}</p>
                </div>
              )}
              {items
                .filter((item) => item.status === "approved")
                .map((item) => (
                  <div
                    key={item.item_id}
                    className="mb-4 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
                  >
                    <div>
                      <p>{item.description || billLabel(item.type)}</p>
                      <p className="mt-1 text-(--color-text-caption)">
                        {billLabel(item.type)}
                      </p>
                    </div>
                    <div className="flex items-center gap-7">
                      <span>{billMoney(item.amount, item.currency)}</span>
                      {canEdit && (
                        <button
                          type="button"
                          aria-label={`Remove ${item.description || "item"}`}
                          className="[&_svg]:size-4"
                          onClick={() => {
                            setSelected(item);
                            setDecision("remove");
                          }}
                        >
                          <TrashIcon />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              <div
                className="mb-4 mt-8 flex border-b border-(--color-primary)"
                role="tablist"
                aria-label="Invoice item approvals"
              >
                {[
                  ["pending", "Pending"],
                  ["approved", "Approved"],
                  ["rejected", "Denied"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={tab === value}
                    className={`flex-1 border-b-2 py-3 body-xs ${tab === value ? "border-(--color-text-active)" : "border-transparent"}`}
                    onClick={() => setTab(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mb-4 body-xs text-(--color-text-caption)">
                Check all {tab} invoice items listed below
              </p>
              <div className="space-y-3">
                {items
                  .filter((item) => item.status === tab)
                  .map((item) => (
                    <div
                      key={item.item_id}
                      className="flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
                    >
                      <div>
                        <p>{item.description || billLabel(item.type)}</p>
                        <p className="mt-1 text-(--color-text-caption)">
                          {billLabel(item.type)}
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <span>{billMoney(item.amount, item.currency)}</span>
                        <TextAction
                          onClick={() => {
                            setSelected(item);
                            setDecision(undefined);
                          }}
                        >
                          View
                        </TextAction>
                      </div>
                    </div>
                  ))}
                {!items.some((item) => item.status === tab) && (
                  <BillEmpty
                    title="No items found"
                    description="Invoice items with this status will appear here."
                  />
                )}
              </div>
            </>
          ) : (
            <BillEmpty
              title="No open invoice"
              description="The current invoice cycle will appear here."
            />
          )}
        </BillPanel>
        <div className="space-y-6 min-w-0">
          <BillPanel>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="body-sm-medium">One-Off Payment</h2>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Pay the contractor out of cycle
                </p>
              </div>
              <Button
                size="SMALL"
                color="WHITE"
                className="shrink-0 px-2 py-1 body-xs"
                disabled={
                  contract.contract_status !== "active" || mutation.busy
                }
                onClick={() => setForm("oneoff")}
              >
                Add one-off payment
              </Button>
            </div>
            {items
              .filter(
                (item) => item.kind === "one_off" && item.status !== "removed",
              )
              .map((item) => (
                <div
                  key={item.item_id}
                  className="mt-5 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
                >
                  <div>
                    <p>{item.description || "One-off"}</p>
                    <p className="mt-1 text-(--color-text-caption)">One-off</p>
                  </div>
                  <p>{billMoney(item.amount, item.currency)}</p>
                </div>
              ))}
          </BillPanel>
          <BillPanel>
            <h2 className="mb-5 body-sm-medium">Invoice history</h2>
            <BillReadTable
              rows={contract.history}
              columns={columns}
              loading={false}
              onRetry={read.reload}
              keyExtractor={(value) => value.invoice_id}
              emptyTitle="No invoices yet"
              emptyDescription="Previous invoices will appear here."
            />
          </BillPanel>
        </div>
      </div>
      {form && (
        <BillItemForm
          hireId={id}
          currency={contract.details.compensation.currency}
          mode={form}
          onClose={() => {
            setForm(undefined);
            read.reload();
          }}
          onSaved={(result) => {
            setForm(undefined);
            read.reload();
            if (result.pay_now) pay(result.invoice);
          }}
        />
      )}
      {confirmFinalize && invoice && contract && (
        <BillConfirm
          title="Finalize invoice"
          details={[
            ["Contractor", contractorName(contract.contractor)],
            [
              "Period",
              `${billDate(invoice.period_start)} - ${billDate(invoice.period_end)}`,
            ],
            ["Amount", billMoney(invoice.total, invoice.currency)],
          ]}
          confirmLabel={
            contract.payment_channel === "payroll"
              ? "Finalize invoice"
              : "Finalize and pay"
          }
          busyLabel="Finalizing..."
          busy={mutation.busy}
          error={mutation.error}
          onClose={() => setConfirmFinalize(false)}
          onConfirm={() =>
            void mutation.run(
              () =>
                post<{ invoice: ContractorInvoice }>(
                  `invoices/${encodeURIComponent(invoice.invoice_id)}/finalize`,
                ),
              ({ invoice: finalized }) => {
                setConfirmFinalize(false);
                read.reload();
                if (
                  finalized.payment_channel === "payroll" ||
                  finalized.status === "settled_by_payroll"
                )
                  setSuccess("Invoice Finalized");
                else pay(finalized);
              },
            )
          }
        >
          This closes the current cycle now and issues an invoice for the full
          cycle fee, due today. The fee is not pro-rated and this can&apos;t be
          undone. The next cycle still starts on its usual date.
        </BillConfirm>
      )}
      {cancelling && contract && (
        <BillConfirm
          title="Cancel invoice"
          details={[
            ["Contractor", contractorName(contract.contractor)],
            ["Invoice number", cancelling.number || "-"],
            ["Amount", billMoney(cancelling.total, cancelling.currency)],
          ]}
          confirmLabel="Cancel invoice"
          busyLabel="Cancelling..."
          busy={mutation.busy}
          confirmDisabled={mutation.uncertain}
          error={mutation.error}
          onClose={() => setCancelling(undefined)}
          onConfirm={() =>
            void mutation.run(
              () =>
                post<{ invoice: ContractorInvoice }>(
                  `invoices/${encodeURIComponent(cancelling.invoice_id)}/cancel`,
                ),
              () => {
                setCancelling(undefined);
                read.reload();
                setSuccess("Invoice Cancelled");
              },
            )
          }
        >
          This withdraws the one-off invoice so it can no longer be paid. This
          can&apos;t be undone.
        </BillConfirm>
      )}
      {selected && !decision && (
        <InvoiceItemDialog
          item={selected}
          canDecide={!!canEdit}
          onClose={closeItem}
          onReject={() => setDecision("reject")}
          onApprove={() => decide(selected, "approved")}
        />
      )}
      {selected && decision && (
        <RejectInvoiceItem
          removing={decision === "remove"}
          onClose={closeItem}
          onReject={async (reason) => {
            if (decision === "remove") {
              await contractorBillsService.remove(
                billHireResource(
                  id,
                  `contract/items/${encodeURIComponent(selected.item_id)}`,
                ),
                { reason },
                read.businessId!,
              );
              closeItem();
            } else await decide(selected, "rejected", reason);
          }}
        />
      )}
      <Modal
        isOpen={!!success}
        onClose={() => setSuccess("")}
        className="max-w-sm"
      >
        <SuccessModal
          isOpen
          title={success}
          message=""
          onClose={() => setSuccess("")}
        />
      </Modal>
      {preview && (
        <BillInvoicePreview
          hireId={id}
          invoiceId={preview}
          onClose={() => setPreview(undefined)}
        />
      )}
    </>
  );
}
