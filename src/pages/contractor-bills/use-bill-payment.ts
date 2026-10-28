import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { useBills } from "./bills-context";
import { billsRoutes } from "./routes";
import type { BillInvoice } from "./types";
import { paymentTotal, paymentSelectionError } from "./payment-calculations";

export function useBillPayment() {
  const { invoices, wallets, paymentGateway } = useBills();
  const navigate = useNavigate();
  const location = useLocation();
  const origin = location.state as {
    invoices?: BillInvoice[];
    returnTo?: string;
  } | null;
  const available = origin?.invoices ?? invoices;
  const [selectedIds, setSelectedIds] = useState(() =>
    available
      .filter((invoice) => invoice.status !== "Paid")
      .map((invoice) => invoice.id),
  );
  const [walletId, setWalletId] = useState("cad");
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [token, setToken] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inFlight = useRef(false);
  const selectedInvoices = available.filter((invoice) =>
    selectedIds.includes(invoice.id),
  );
  const total = paymentTotal(selectedInvoices);
  const wallet = wallets.find((value) => value.id === walletId);
  const currency = selectedInvoices[0]?.currency ?? "CAD";
  const select = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
    setError("");
  };
  const selectAll = () => {
    const ids = available
      .filter((invoice) => invoice.status !== "Paid")
      .map((invoice) => invoice.id);
    setSelectedIds((current) =>
      ids.every((id) => current.includes(id)) ? [] : ids,
    );
    setError("");
  };
  const back = () => {
    setError("");
    if (step) setStep(step - 1);
    else navigate(origin?.returnTo ?? billsRoutes.payments);
  };
  const next = () => {
    if (!selectedInvoices.length) {
      setError("Select at least one invoice");
      return;
    }
    if (step === 1) {
      const selectionError = paymentSelectionError(selectedInvoices, wallet);
      if (selectionError) {
        setError(selectionError);
        return;
      }
    }
    setError("");
    setStep(step + 1);
  };
  const requestOtp = async () => {
    if (inFlight.current || !wallet || !selectedInvoices.length) return;
    const selectionError = paymentSelectionError(selectedInvoices, wallet);
    if (selectionError) {
      setError(selectionError);
      return;
    }
    if (!paymentGateway) {
      setError("Payments are not available yet.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await paymentGateway.requestOtp({
        invoiceIds: selectedIds,
        walletId: wallet.id,
      });
      setToken(response.token);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const confirm = async (code: string) => {
    if (!paymentGateway || !token || inFlight.current) return;
    inFlight.current = true;
    setProcessing(true);
    try {
      await paymentGateway.confirm({ token, code });
      setToken(undefined);
      setSubmitted(true);
    } finally {
      inFlight.current = false;
      setProcessing(false);
    }
  };
  const resend = async () => {
    if (paymentGateway && token) await paymentGateway.resendOtp(token);
  };
  return {
    available,
    selectedIds,
    selectedInvoices,
    total,
    wallet,
    walletId,
    wallets,
    currency,
    step,
    error,
    busy,
    processing,
    submitted,
    token,
    select,
    selectAll,
    back,
    next,
    setWalletId,
    requestOtp,
    confirm,
    resend,
    cancelOtp: () => setToken(undefined),
    finish: () => navigate(billsRoutes.payments),
  };
}
