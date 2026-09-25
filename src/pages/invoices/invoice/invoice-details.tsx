import { ArrowLeft } from "@/components/shared/icons";
import { useNavigate, useParams } from "react-router";
import InvoiceTemplateOne from "./components/invoice-templates/invoice-template-one";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { invoiceService } from "@/api/services/invoice.services";
import type { Invoice, Payment } from "@/utils/lib/types/invoice.types";
import { format } from "date-fns";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import FormatCurrency from "@/components/shared/format-currency";
import ReceiptFileRow from "./components/receiptFlow";
import VoidModal from "./components/voidModal";
import { getStatusBadge } from "./components/invoice-status";

const PaymentDetailRows = ({ payment }: { payment: Payment }) => {
  const dateSource =
    payment.settled_at ?? payment.reviewed_at ?? payment.created_at;
  const statusColor =
    payment.status === "settled"
      ? "text-[#078900]"
      : payment.status === "pending_confirmation"
        ? "text-[#DA6D1F]"
        : "text-[#514A68]";
  const statusLabel =
    payment.status === "settled"
      ? "Completed"
      : payment.status === "pending_confirmation"
        ? "Pending"
        : payment.status;

  const rows: { label: string; value: React.ReactNode }[] = [
    {
      label: "Invoice Amount",
      value: payment.invoice_amount ? (
        <FormatCurrency
          amount={parseFloat(payment.invoice_amount.amount)}
          code={payment.invoice_amount.currency}
        />
      ) : (
        "—"
      ),
    },
    {
      label: "Settlement Amount",
      value: payment.settlement_amount ? (
        <FormatCurrency
          amount={parseFloat(payment.settlement_amount.amount)}
          code={payment.settlement_amount.currency}
        />
      ) : (
        "—"
      ),
    },
    {
      label: "Status",
      value: (
        <span className={`font-semibold ${statusColor}`}>{statusLabel}</span>
      ),
    },
    { label: "FX Rate", value: payment.rate_display || "—" },
    { label: "Transaction Reference", value: payment.payment_reference },
    { label: "Transaction Type", value: "Invoice Payment" },
    {
      label: "Payment Method",
      value:
        payment.method === "bank_transfer"
          ? "Bank Transfer"
          : payment.method === "interac"
            ? "Interac e-Transfer"
            : "Card",
    },
    ...(payment.method === "interac" && payment.interac_details?.email
      ? [{ label: "Interac Email", value: payment.interac_details.email }]
      : []),
    {
      label: "Time",
      value: dateSource ? format(new Date(dateSource), "HH:mm") : "—",
    },
    {
      label: "Date",
      value: dateSource ? format(new Date(dateSource), "MMM d, yyyy") : "—",
    },
    {
      label: "FX Rate Status at Submission",
      value: (
        <span
          className={
            payment.quote_expired_at_submission
              ? "text-[#F04C4C] font-semibold"
              : "text-[#078900] font-semibold"
          }>
          {payment.quote_expired_at_submission ? "Expired" : "Valid"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between items-center gap-4">
          <span className="text-sm text-[#514A68] shrink-0">{label}</span>
          <span className="text-sm font-medium text-[#363146] text-right">
            {value}
          </span>
        </div>
      ))}
    </div>
  );
};

const PaymentPanel = ({
  invoice,
  onApprove,
  onReject,
  onPrint,
}: {
  invoice: Invoice;
  onApprove: (paymentId: string, note: string) => void;
  onReject: (paymentId: string, note: string) => void;
  onPrint: () => void;
}) => {
  const [reviewNote, setReviewNote] = useState("");

  const activePayment = invoice.payments?.find(
    (p) => p.status === "settled" || p.status === "pending_confirmation",
  );

  // No active payment yet
  if (!activePayment) {
    return (
      <div className="w-full md:min-w-[404px] md:w-auto md:shrink-0 bg-white p-6 border border-[#EEEEF4] rounded">
        <h3 className="text-xl font-bold text-[#1D1A27] mb-6">
          Payment Details
        </h3>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-base font-semibold text-[#DA6D1F] mb-1">
            Payment Pending
          </p>
          <p className="text-sm text-black font-medium my-3">
            Client is yet to make Payments
          </p>
          {invoice.due_date && (
            <p className="text-sm text-black mb-8">
              Due on {format(new Date(invoice.due_date), "MM/dd/yyyy")}
            </p>
          )}
          <button
            disabled
            className="w-full py-3.5 rounded bg-[#EEEEF4] text-[#8B83A4] font-semibold text-sm cursor-not-allowed">
            Print Receipt
          </button>
        </div>
      </div>
    );
  }

  // Pending confirmation — review panel
  if (activePayment.status === "pending_confirmation") {
    return (
      <div className="w-full md:min-w-[404px] md:w-auto md:shrink-0 bg-white p-6 border border-[#EEEEF4] rounded">
        <h3 className="text-xl font-bold text-[#1D1A27] mb-6">
          Payment Details
        </h3>
        <ReceiptFileRow payment={activePayment} />
        <PaymentDetailRows payment={activePayment} />
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#1D1A27] mb-2">
            Review Note (Optional)
          </p>
          <div className="relative">
            <textarea
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value.slice(0, 100))}
              placeholder="Enter review note"
              className="w-full border border-[#DFDFEA] rounded px-3 py-2 text-sm text-[#1D1A27] resize-none h-24 focus:outline-none focus:border-[#3C329D]"
            />
            <span className="absolute bottom-2 right-3 text-xs text-[#8B83A4]">
              {reviewNote.length}/100
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onReject(activePayment.payment_id, reviewNote)}
            className="flex-1 py-3 rounded font-semibold text-[#F04C4C] bg-[#FFEDED] hover:bg-[#ffdbdb] transition-colors text-sm">
            Reject Payment
          </button>
          <button
            onClick={() => onApprove(activePayment.payment_id, reviewNote)}
            className="flex-1 py-3 rounded font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm">
            Approve Payment
          </button>
        </div>
      </div>
    );
  }

  // Settled — completed panel
  return (
    <div className="w-full md:min-w-[404px] md:w-auto md:shrink-0 bg-white p-6 border border-[#EEEEF4] rounded">
      <h3 className="text-xl font-bold text-[#1D1A27] mb-6">Payment Details</h3>
      <ReceiptFileRow payment={activePayment} />
      <PaymentDetailRows payment={activePayment} />
      <button
        onClick={onPrint}
        className="w-full py-3.5 rounded bg-[#3C329D] text-white font-semibold text-sm hover:bg-[#342a8d] transition-colors">
        Print Receipt
      </button>
    </div>
  );
};

const InvoiceDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const businessId = useSelector(selectBusinessId) as string;
  const { showSuccess, showError } = useToast();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVoidModal, setShowVoidModal] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchInvoice = async () => {
      if (!businessId || !id) return;
      setLoading(true);
      try {
        const res = await invoiceService.getInvoice(businessId, id);
        if (!ignore) setInvoice(res.data.data);
      } catch (error) {
        if (!ignore) showError(getErrorMessage(error));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchInvoice();
    return () => {
      ignore = true;
    };
  }, [businessId, id]);

  const handleSend = async () => {
    if (!invoice || !businessId) return;
    try {
      const res = await invoiceService.sendInvoice(
        businessId,
        invoice.invoice_id,
      );
      showSuccess(res.data.message || "Invoice sent successfully");
      setInvoice(res.data.data);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!invoice || !businessId) return;
    try {
      await invoiceService.deleteInvoice(businessId, invoice.invoice_id);
      showSuccess("Invoice deleted");
      navigate("/invoices");
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handleVoid = async (reason: string) => {
    if (!invoice || !businessId) return;
    setShowVoidModal(false);
    try {
      const res = await invoiceService.voidInvoice(
        businessId,
        invoice.invoice_id,
        reason || undefined,
      );
      showSuccess("Invoice voided");
      setInvoice(res.data.data);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handleDownloadPDF = async () => {
    if (!invoice || !businessId) return;
    try {
      const res = await invoiceService.getInvoicePdf(
        businessId,
        invoice.invoice_id,
      );
      window.open(res.data.data.url, "_blank");
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handlePrintInvoice = async () => {
    if (!invoice || !businessId) return;
    try {
      const res = await invoiceService.getInvoicePdf(
        businessId,
        invoice.invoice_id,
      );
      window.open(res.data.data.url, "_blank");
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handleCopyLink = () => {
    if (!invoice?.payment_link) return;
    void navigator.clipboard.writeText(invoice.payment_link);
    showSuccess("Payment link copied");
  };

  const handleApprovePayment = async (paymentId: string, note: string) => {
    if (!invoice || !businessId) return;
    try {
      const res = await invoiceService.approvePayment(
        businessId,
        invoice.invoice_id,
        paymentId,
        { note: note || undefined },
      );
      showSuccess("Invoice payment approved");
      setInvoice((prev) =>
        prev
          ? {
              ...prev,
              payments: prev.payments.map((p) =>
                p.payment_id === paymentId ? res.data.data : p,
              ),
            }
          : prev,
      );
      const refreshed = await invoiceService.getInvoice(
        businessId,
        invoice.invoice_id,
      );
      setInvoice(refreshed.data.data);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  const handleRejectPayment = async (paymentId: string, note: string) => {
    if (!invoice || !businessId) return;
    try {
      const res = await invoiceService.rejectPayment(
        businessId,
        invoice.invoice_id,
        paymentId,
        { note: note || undefined },
      );
      showSuccess("Invoice payment rejected");
      setInvoice((prev) =>
        prev
          ? {
              ...prev,
              payments: prev.payments.map((p) =>
                p.payment_id === paymentId ? res.data.data : p,
              ),
            }
          : prev,
      );
      const refreshed = await invoiceService.getInvoice(
        businessId,
        invoice.invoice_id,
      );
      setInvoice(refreshed.data.data);
    } catch (error) {
      showError(getErrorMessage(error));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <img
          src="/assets/Loader.svg"
          alt="loader"
          className="animate-spin mb-4"
        />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-[#514A68]">Invoice not found</p>
        <button
          onClick={() => navigate("/invoices")}
          className="text-[#3C329D] font-medium">
          Go back
        </button>
      </div>
    );
  }

  const issuedAt = invoice.issued_at ?? invoice.created_at;
  const invoiceData = {
    invoiceNumber: invoice.invoice_number || "Draft",
    issueDate: issuedAt
      ? format(new Date(issuedAt), "dd MMM, yyyy")
      : "—",
    dueDate: invoice.due_date
      ? format(new Date(invoice.due_date), "dd MMM, yyyy")
      : "—",
    logo: invoice.logo_url,
    companyName:
      invoice.billing_info?.company_name || invoice.client?.company_name || "—",
    notes: invoice.notes || "",
    currency: invoice.currency || "NGN",
    billFrom: {
      name: invoice.billing_info?.company_name || "—",
      address: invoice.billing_info?.address || "",
      location:
        [
          invoice.billing_info?.city,
          invoice.billing_info?.state,
          invoice.billing_info?.country,
        ]
          .filter(Boolean)
          .join(", ") || "",
    },
    billedTo: {
      name: invoice.client?.company_name || "—",
      address: invoice.client?.billing_address || "",
      location:
        [invoice.client?.city, invoice.client?.state, invoice.client?.country]
          .filter(Boolean)
          .join(", ") || "",
    },
    onDownload: invoice.status !== "draft" ? handleDownloadPDF : undefined,
    items: invoice.line_items.map((item) => ({
      id: item.line_item_id,
      description: item.description,
      quantity: parseFloat(item.quantity) || 0,
      unitPrice: parseFloat(item.unit_amount.amount) || 0,
      total: parseFloat(item.total.amount) || 0,
    })),
    subtotal: parseFloat(invoice.subtotal?.amount) || 0,
    tax: invoice.tax_rate_bps ? invoice.tax_rate_bps / 100 : 0,
    discount: invoice.discount_rate_bps ? invoice.discount_rate_bps / 100 : 0,
    total: parseFloat(invoice.total?.amount) || 0,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row  md:items-center justify-between gap-8 ">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-start flex-col">
            <div className="flex items-center gap-4">
              <span
                onClick={() => navigate("/invoices")}
                className="cursor-pointer">
                <ArrowLeft />
              </span>
              <p className="text-[20px] font-semibold text-[#1D1A27]">
                {invoiceData.invoiceNumber}
              </p>
            </div>
            <p className="text-sm font-medium text-[#514A68]">
              Invoice from Rolla Business
            </p>
          </div>
          {getStatusBadge({ invoice })}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {invoice.status === "draft" && (
            <>
              <button
                onClick={handleDelete}
                className="px-3 py-[7px] rounded font-semibold text-[#F04C4C] bg-[#FFEDED] hover:bg-[#ffdbdb] transition-colors whitespace-nowrap text-sm">
                Delete Draft
              </button>
              <button
                onClick={() => navigate(`/invoices/${invoice.invoice_id}/edit`)}
                className="px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors whitespace-nowrap text-sm">
                Edit Draft
              </button>
              <button
                onClick={handleSend}
                className="px-3 py-[7px] rounded font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors whitespace-nowrap text-sm">
                Send Invoice
              </button>
            </>
          )}

          {(invoice.status === "sent" ||
            invoice.display_status === "overdue") && (
            <>
              <button
                onClick={handleCopyLink}
                className="px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors whitespace-nowrap text-sm">
                Copy Link
              </button>
              <button
                onClick={() => setShowVoidModal(true)}
                className="px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors whitespace-nowrap text-sm">
                Void Invoice
              </button>
            </>
          )}

          {invoice.status === "paid" && (
            <>
              <button
                onClick={handleDownloadPDF}
                className="px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors whitespace-nowrap text-sm">
                Download PDF
              </button>
              <button
                onClick={handlePrintInvoice}
                className="px-3 py-[7px] rounded font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#e5e5eb] transition-colors whitespace-nowrap text-sm">
                Print Copy
              </button>
            </>
          )}
        </div>
      </div>

      {showVoidModal && (
        <VoidModal
          onConfirm={handleVoid}
          onClose={() => setShowVoidModal(false)}
        />
      )}

      <div className="boxWidth mt-8 flex flex-col sm:flex-row items-stretch sm:items-start gap-6">
        <div className="flex-1 min-w-0">
          <InvoiceTemplateOne data={invoiceData} />
        </div>

        <PaymentPanel
          invoice={invoice}
          onApprove={handleApprovePayment}
          onReject={handleRejectPayment}
          onPrint={handlePrintInvoice}
        />
      </div>
    </div>
  );
};

export default InvoiceDetails;
