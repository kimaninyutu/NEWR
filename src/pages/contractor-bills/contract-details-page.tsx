import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import Button from "@/components/shared/form/button";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import { Table, type Column } from "@/components/shared/table";
import {
  TrashIcon,
  EyeIcon,
  DownloadDocsIcon,
} from "@/components/shared/icons";
import { initials } from "@/utils/utils";
import { useBills } from "./bills-context";
import { BillPanel, RowMenu, Status, TextAction } from "./components";
import { currencyAmount, date, dollars } from "./formatters";
import BillItemForm, { type BillItemFormMode } from "./bill-item-form";
import { InvoiceItemDialog, RejectInvoiceItem } from "./invoice-item-dialog";
import BillInvoicePreview from "./invoice-preview";
import { downloadBillInvoice } from "./invoice-document";
import { billsRoutes, billContractPath } from "./routes";
import type { BillInvoice, BillItem, ItemStatus } from "./types";
import { paymentTotal } from "./payment-calculations";

export default function BillContractDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { contracts, items, history, addItem, removeItem, reviewItem } =
    useBills();
  const contract = contracts.find((value) => value.id === id);
  const contractItems = items.filter((item) => item.contractId === id);
  const [form, setForm] = useState<BillItemFormMode>();
  const [tab, setTab] = useState<ItemStatus>("Pending");
  const [selectedItem, setSelectedItem] = useState<BillItem | undefined>(() =>
    location.state?.showPendingItem
      ? contractItems.find((item) => item.status === "Pending")
      : undefined,
  );
  const [rejecting, setRejecting] = useState(false);
  const [approved, setApproved] = useState(false);
  const [preview, setPreview] = useState<BillInvoice>();
  if (!contract)
    return (
      <BillPanel>
        <p>Contract not found</p>
        <Link
          to={billsRoutes.contracts}
          className="mt-4 inline-block text-(--color-text-active)"
        >
          Back to contracts
        </Link>
      </BillPanel>
    );
  const invoiceItems = contractItems.filter(
    (item) =>
      item.status === "Approved" &&
      ["Bonus", "Pay as you go"].includes(item.type),
  );
  const oneoffs = contractItems.filter((item) => item.type === "One-off");
  const total = paymentTotal([
    { amount: contract.type === "fixed" ? contract.monthlyAmount : 0 },
    ...invoiceItems,
  ]);
  const dueInvoice: BillInvoice = {
    id: contract.id,
    contractId: contract.id,
    contractor: contract.contractor,
    dueDate: "2026-10-30",
    periodStart: "2026-10-01",
    periodEnd: "2026-10-28",
    amount: total,
    currency: contract.currency,
    status: "Unpaid",
  };
  const closeItem = () => {
    setSelectedItem(undefined);
    setRejecting(false);
  };
  const columns: Column<BillInvoice>[] = [
    { header: "Invoice ID", accessor: "id" },
    {
      header: "Payment Period",
      render: (invoice) =>
        `${date(invoice.periodStart, "MMM d")} - ${date(invoice.periodEnd, "MMM d")}`,
    },
    {
      header: "Status",
      render: (invoice) => <Status value={invoice.status} />,
    },
    {
      header: "",
      render: (invoice) => (
        <RowMenu
          label={`Actions for ${invoice.id}`}
          actions={[
            {
              label: "View Invoice",
              icon: <EyeIcon />,
              onClick: () => setPreview(invoice),
            },
            {
              label: "Download Invoice",
              icon: <DownloadDocsIcon />,
              onClick: () => downloadBillInvoice(invoice, contract),
            },
          ]}
        />
      ),
    },
  ];
  return (
    <>
      <div className="mb-9 flex items-center gap-5">
        <span className="flex size-12 items-center justify-center rounded-full bg-(--color-secondary) body-md-medium">
          {initials(contract.contact)}
        </span>
        <div>
          <h1 className="body-md-semibold">{contract.contact}</h1>
          <p className="mt-1 body-xs">{contract.jobTitle}</p>
        </div>
        <div className="ml-4">
          <p className="flex items-center gap-2 body-xs">
            <span
              className={`size-2 rounded-full ${contract.status === "Active" ? "bg-(--color-success)" : "bg-(--color-text-disabled)"}`}
            />
            {contract.status}
          </p>
          <p className="mt-2 body-xs">
            {contract.type === "fixed" ? "Fixed Contract" : "Pay as you go"}
          </p>
        </div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <BillPanel>
          {contract.type === "pay_as_you_go" && (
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
                onClick={() => setForm("task")}
              >
                Add task
              </Button>
            </div>
          )}
          <div className="border border-(--color-secondary) p-5">
            <h2 className="body-sm">Total Amount</h2>
            <p className="my-2 h5 text-(--color-text-active)">
              {dollars(total)}
            </p>
            <p className="mb-4 body-xs text-(--color-text-caption)">
              Payment Due on Oct 30th, 2026
            </p>
            <Button
              size="SMALL"
              className="w-full"
              disabled={total <= 0 || contract.status !== "Active"}
              onClick={() =>
                navigate(billsRoutes.pay, {
                  state: {
                    invoices: [dueInvoice],
                    returnTo: billContractPath(contract.id),
                  },
                })
              }
            >
              Finalize invoice and pay
            </Button>
          </div>
          <div className="mb-2 mt-5 flex items-center justify-between gap-4">
            <h2 className="body-sm-medium">Invoice Details</h2>
            <Button
              size="SMALL"
              color="WHITE"
              className="px-2 py-1 body-xs"
              onClick={() => setForm("adjustment")}
            >
              Adjust Invoice
            </Button>
          </div>
          <p className="mb-4 body-xs text-(--color-text-caption)">
            Add or remove extra items to the list
          </p>
          {(contract.type === "fixed" || invoiceItems.length > 0) && (
            <div className="mb-5 flex items-center justify-between gap-4 rounded bg-(--color-secondary)/30 p-4 body-xs">
              <div>
                <p>Oct 1st - Oct 28th</p>
                <p className="mt-2 text-(--color-text-caption)">
                  {(contract.type === "fixed" ? 1 : 0) + invoiceItems.length}{" "}
                  {invoiceItems.length ? "items" : "item"}
                </p>
              </div>
              <div className="text-right">
                <TextAction onClick={() => setPreview(dueInvoice)}>
                  View
                </TextAction>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Awaiting payment
                </p>
              </div>
            </div>
          )}
          {contract.type === "fixed" && (
            <div className="mb-4 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs">
              <div>
                <p>Monthly payment</p>
                <p className="mt-1 text-(--color-text-caption)">Fixed Rate</p>
              </div>
              <p>{dollars(contract.monthlyAmount, 0)}</p>
            </div>
          )}
          {invoiceItems.map((item) => (
            <div
              key={item.id}
              className="mb-4 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
            >
              <div>
                <p>{item.description}</p>
                <p className="mt-1 text-(--color-text-caption)">{item.type}</p>
              </div>
              <div className="flex items-center gap-7">
                <span>{dollars(item.amount, 0)}</span>
                {item.type === "Bonus" && (
                  <button
                    type="button"
                    aria-label={`Remove ${item.description}`}
                    className="[&_svg]:size-4"
                    onClick={() => removeItem(item.id)}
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
            {(["Pending", "Approved", "Denied"] as const).map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={tab === status}
                className={`flex-1 border-b-2 py-3 body-xs ${tab === status ? "border-(--color-text-active)" : "border-transparent"}`}
                onClick={() => setTab(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <p className="mb-4 body-xs text-(--color-text-caption)">
            Check all {tab.toLowerCase()} invoice items listed below
          </p>
          <div className="space-y-3">
            {contractItems
              .filter((item) => item.type === "Expense" && item.status === tab)
              .map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
                >
                  <div>
                    <p>{item.description}</p>
                    <p className="mt-1 text-(--color-text-caption)">
                      {item.type}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    <span>{dollars(item.amount, 0)}</span>
                    <TextAction onClick={() => setSelectedItem(item)}>
                      View
                    </TextAction>
                  </div>
                </div>
              ))}
          </div>
        </BillPanel>
        <div className="space-y-6">
          <BillPanel>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="body-sm-medium">One-Off Payment</h2>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Pay the contractor out of circle
                </p>
              </div>
              <Button
                size="SMALL"
                color="WHITE"
                className="shrink-0 px-2 py-1 body-xs"
                onClick={() => setForm("oneoff")}
              >
                Add one-off payment
              </Button>
            </div>
            {oneoffs.map((item) => (
              <div
                key={item.id}
                className="mt-5 flex items-center justify-between gap-4 rounded border border-(--color-primary) p-4 body-xs"
              >
                <div>
                  <p>{item.description}</p>
                  <p className="mt-1 text-(--color-text-caption)">One-off</p>
                </div>
                <p>{currencyAmount(item.amount, item.currency)}</p>
              </div>
            ))}
          </BillPanel>
          <BillPanel>
            <h2 className="mb-5 body-sm-medium">Invoice history</h2>
            <Table
              data={history}
              columns={columns}
              keyExtractor={(invoice) => invoice.id}
              className="overflow-visible [&_table]:border-spacing-y-0 [&_td]:px-3 [&_td]:py-4 [&_th]:px-3 [&_th]:py-3"
            />
          </BillPanel>
        </div>
      </div>
      {form && (
        <BillItemForm
          currency={contract.currency}
          mode={form}
          onClose={() => setForm(undefined)}
          onAdd={(item) => {
            addItem({ ...item, contractId: contract.id });
            setForm(undefined);
          }}
        />
      )}
      {selectedItem && !rejecting && (
        <InvoiceItemDialog
          item={selectedItem}
          onClose={closeItem}
          onReject={() => setRejecting(true)}
          onApprove={() => {
            reviewItem(selectedItem.id, "Approved");
            closeItem();
            setApproved(true);
          }}
        />
      )}
      {selectedItem && rejecting && (
        <RejectInvoiceItem
          onClose={() => setRejecting(false)}
          onReject={(reason) => {
            reviewItem(selectedItem.id, "Denied", reason);
            closeItem();
          }}
        />
      )}
      {preview && (
        <BillInvoicePreview
          invoice={preview}
          contract={contract}
          onClose={() => setPreview(undefined)}
        />
      )}
      <Modal
        isOpen={approved}
        onClose={() => setApproved(false)}
        className="max-w-[360px] rounded-[3px]"
      >
        <SuccessModal
          isOpen
          title="Invoice Item Approved"
          message=""
          onClose={() => setApproved(false)}
          className="[&_.w-45]:size-36 [&_.w-35]:size-32 [&_.w-25]:size-28 [&_.w-15]:size-14 [&_.shadow-lg]:shadow-none [&_.shadow-lg]:border [&_.shadow-lg]:border-(--color-primary) [&_.shadow-sm]:shadow-none [&_svg]:size-7 [&_p:empty]:hidden"
        />
      </Modal>
    </>
  );
}
