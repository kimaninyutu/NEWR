import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { publicPaymentService } from "@/api/services/public-payment.services";
import type { PublicInvoiceData } from "@/utils/lib/types/public-payment.types";
import type { Payment } from "@/utils/lib/types/invoice.types";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import InvoiceSummary from "./components/invoice-summary";
import ManualPaymentFlow from "./components/manual-payment-flow";
import CardPaymentFlow from "./components/card-payment-flow";
import PaymentSuccess from "./components/payment-success";
import PaymentError from "./payment-error";

export type PaymentFlowState = "summary" | "manual" | "card" | "success";

const PublicPaymentPage = () => {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<PublicInvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flowState, setFlowState] = useState<PaymentFlowState>("summary");
  const [intentData, setIntentData] = useState<Payment | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { showError } = useToast();

  useEffect(() => {
    let ignore = false;
    const fetchInvoice = async () => {
      if (!token) return;
      try {
        const res = await publicPaymentService.getPublicInvoice(token);
        if (!ignore) {
          setData(res.data.data);
          if (res.data.data.invoice.status === "paid") {
            setFlowState("success");
          }
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchInvoice();
    return () => {
      ignore = true;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="auth-background min-h-screen flex items-center justify-center">
        <svg
          className="animate-spin h-10 w-10 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="auth-background">
        <div className="bg-white rounded p-10 mx-3 max-w-md ">
          <PaymentError />
        </div>
      </div>
    );
  }

  const businessName = data.invoice?.billing_info?.company_name || "Business";

  const handlePayInitiated = async (optionId: string) => {
    const option = data.payment_options.find(
      (o) => o.payment_option_id === optionId,
    );
    if (!option) return;

    setSelectedOptionId(optionId);

    if (option.method === "bank_transfer" || option.method === "interac") {
      setIsProcessing(true);
      try {
        const res = await publicPaymentService.createPaymentIntent(
          token!,
          optionId,
        );
        setIntentData(res.data.data);
        setFlowState("manual");
      } catch (err) {
        showError(getErrorMessage(err));
      } finally {
        setIsProcessing(false);
      }
    } else {
      setFlowState("card");
    }
  };

  const handleManualConfirm = async (file: File | null) => {
    if (!intentData) return;
    setIsProcessing(true);
    try {
      const res = await publicPaymentService.confirmPayment(
        token!,
        intentData.payment_id,
      );

      if (file && res.data.data?.payment_id) {
        const paymentId = res.data.data.payment_id;
        const presigned = await publicPaymentService.getReceiptUploadUrl(
          token!,
          paymentId,
          file.name,
        );

        await fetch(presigned.data.data.url, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type },
        });

        await publicPaymentService.registerReceipt(token!, paymentId, {
          file_key: presigned.data.data.file_key,
          filename: file.name,
          content_type: file.type,
        });
      }

      setFlowState("success");
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardConfirm = async (cardData: {
    card_number: string;
    card_holder_name: string;
    expiry: string;
    cvc: string;
  }) => {
    setIsProcessing(true);
    try {
      const res = await publicPaymentService.createPaymentIntent(
        token!,
        selectedOptionId,
        cardData,
      );

      if (res.data.data.checkout_url) {
        window.location.href = res.data.data.checkout_url;
      } else {
        setFlowState("success");
      }
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="auth-background min-h-screen py-8 overflow-y-auto">
      <div className="bg-white border border-[#EEEEF4] rounded p-6 md:p-10 mx-3 md:mx-[20px] shadow-sm relative overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 md:px-0">
          {flowState === "summary" && (
            <h1 className="text-center font-semibold text-lg text-[#1D1A27] mb-6">
              Payment Invoice from{" "}
              <span className="capitalize">{businessName}</span>
            </h1>
          )}
          {flowState === "summary" && (
            <InvoiceSummary
              data={data}
              onPay={handlePayInitiated}
              onDownload={handleDownload}
            />
          )}
          {flowState === "manual" && (
            <ManualPaymentFlow
              paymentOption={
                data.payment_options.find(
                  (o) => o.payment_option_id === selectedOptionId,
                )!
              }
              intentData={intentData!}
              invoiceNumber={data.invoice.invoice_number || ""}
              onConfirm={handleManualConfirm}
              isConfirming={isProcessing}
            />
          )}
          {flowState === "card" && (
            <CardPaymentFlow
              paymentOption={
                data.payment_options.find(
                  (o) => o.payment_option_id === selectedOptionId,
                )!
              }
              invoiceNumber={data.invoice.invoice_number || ""}
              onConfirm={handleCardConfirm}
              isConfirming={isProcessing}
              invoiceAmount={Number(data.invoice.total.amount)}
              invoiceCurrency={data.invoice.currency}
            />
          )}
          {flowState === "success" && <PaymentSuccess />}
        </div>
      </div>
    </div>
  );
};

export default PublicPaymentPage;
