import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import axios from "axios";
import {
  contractorBillsService,
  billHireResource,
} from "@/api/services/contractor-bills.service";
import { walletService } from "@/api/services/wallet.service";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type {
  ContractorInvoice,
  ContractorInvoices,
  BillPaymentQuote,
  BillPaymentResult,
} from "@/utils/lib/types/contractor-bills.types";
import { useContractorRead } from "../shared/use-contractor-read";
import { billError } from "../shared/bill-error";
import { getServerValidationErrors } from "@/utils/lib/error-utils";
import { billsRoutes } from "../routes";

// Mirrors the backend's status=payable: issued (overdue is a display_status
// of issued), billed by invoice, something to pay, and no payment on its way.
// A failed payment can be paid again; only one in flight blocks it. What is
// paid is `balance_due`: a replacement for a paid invoice is credited with
// what the original collected.
export function canPayInvoice(invoice: ContractorInvoice) {
  return (
    invoice.status === "issued" &&
    invoice.payment_channel === "invoice" &&
    Number(invoice.balance_due) > 0 &&
    !invoice.pending_items &&
    (!invoice.payment.status || invoice.payment.status === "failed")
  );
}

// The pay quote refuses an invoice (for example one under the wallet's
// minimum payment) on `invoice_ids.{id}`, or on `amount` when it was the only
// one sent. Splits those from any other field errors.
export function refusedInvoices(failure: unknown, invoiceIds: string[]) {
  const refused: Record<string, string> = {};
  const other: string[] = [];
  for (const [field, message] of Object.entries(
    getServerValidationErrors(failure),
  )) {
    const invoiceId = field.startsWith("invoice_ids.")
      ? field.slice("invoice_ids.".length)
      : field === "amount" && invoiceIds.length === 1
        ? invoiceIds[0]
        : undefined;
    if (invoiceId && invoiceIds.includes(invoiceId))
      refused[invoiceId] = message;
    else other.push(message);
  }
  return { refused, other };
}

const uncertainPaymentMessage =
  "We could not confirm the payment result. Check Payments before making another payment.";

// status=payable returns exactly what the pay endpoints accept: issued or
// overdue, billed by invoice, with something to pay and no payment on its way.
function usePayableInvoices(page: number) {
  return useContractorRead<ContractorInvoices>("invoices", {
    page,
    limit: 20,
    status: "payable",
  });
}
export function useBillPayment() {
  const navigate = useNavigate();
  const location = useLocation();
  const origin = location.state as {
    invoiceIds?: string[];
    hireId?: string;
    returnTo?: string;
  } | null;
  const [page, setPage] = useState(1);
  const read = usePayableInvoices(page);
  const [selected, setSelected] = useState<Record<string, ContractorInvoice>>(
    {},
  );
  // Why the pay quote refused an invoice, by invoice id.
  const [refusals, setRefusals] = useState<Record<string, string>>({});
  const [walletData, setWalletData] = useState<{
    businessId: string;
    wallets: WalletData[];
    error?: string;
  }>();
  const [walletRevision, setWalletRevision] = useState(0);
  const [walletId, setWalletId] = useState("");
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [quote, setQuote] = useState<BillPaymentQuote>();
  const [otpOpen, setOtpOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<BillPaymentResult>();
  const [uncertain, setUncertain] = useState(false);
  const writing = useRef(false);
  const [presetResult, setPresetResult] = useState<string>();
  const businessId = read.businessId;
  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    walletService.listWallets(undefined, businessId).then(
      ({ data }) => {
        if (!cancelled) setWalletData({ businessId, wallets: data.data });
      },
      (failure) => {
        if (!cancelled)
          setWalletData({ businessId, wallets: [], error: billError(failure) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [businessId, walletRevision]);
  const originIds = JSON.stringify({
    ids: origin?.invoiceIds ?? [],
    hireId: origin?.hireId,
  });
  useEffect(() => {
    const { ids, hireId } = JSON.parse(originIds) as {
      ids: string[];
      hireId?: string;
    };
    if (!businessId || !ids.length || !hireId) return;
    let cancelled = false;
    Promise.all(
      ids.map((invoiceId) =>
        contractorBillsService.read<{ invoice: ContractorInvoice }>(
          billHireResource(hireId, `invoices/${encodeURIComponent(invoiceId)}`),
          businessId,
        ),
      ),
    ).then(
      (responses) => {
        if (cancelled) return;
        const invoices = responses
          .map((response) => response.data.data.invoice)
          .filter(
            (invoice) =>
              ids.includes(invoice.invoice_id) && canPayInvoice(invoice),
          );
        if (invoices.length)
          setSelected(
            Object.fromEntries(
              invoices.map((invoice) => [invoice.invoice_id, invoice]),
            ),
          );
        setPresetResult(originIds);
        if (invoices.length !== ids.length)
          setError(
            "Some selected invoices are no longer available for payment. Check their status in Payments.",
          );
      },
      (failure) => {
        if (!cancelled) {
          setPresetResult(originIds);
          setError(billError(failure));
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [businessId, originIds]);
  const available = read.data?.invoices ?? [];
  const selectedInvoices = Object.values(selected);
  const currency = selectedInvoices[0]?.currency;
  const wallets =
    walletData?.businessId === businessId
      ? walletData.wallets.filter(
          (wallet) =>
            wallet.currency === currency && wallet.status === "active",
        )
      : [];
  const wallet = wallets.find((value) => value.account_id === walletId);
  const select = (invoice: ContractorInvoice) => {
    if (busy || !canPayInvoice(invoice)) return;
    if (
      !selected[invoice.invoice_id] &&
      currency &&
      currency !== invoice.currency
    ) {
      setError("Select invoices in one currency per payment.");
      return;
    }
    if (!selected[invoice.invoice_id] && selectedInvoices.length >= 50) {
      setError("Select at most 50 invoices per payment.");
      return;
    }
    setSelected((current) => {
      const next = { ...current };
      if (next[invoice.invoice_id]) delete next[invoice.invoice_id];
      else next[invoice.invoice_id] = invoice;
      return next;
    });
    setQuote(undefined);
    setError("");
  };
  const selectAll = () => {
    const chosenCurrency = currency || available.find(canPayInvoice)?.currency;
    const eligible = available.filter(
      (invoice) =>
        canPayInvoice(invoice) && invoice.currency === chosenCurrency,
    );
    const all =
      eligible.length > 0 &&
      eligible.every((invoice) => selected[invoice.invoice_id]);
    setSelected((current) => {
      const next = { ...current };
      for (const invoice of eligible) {
        if (all) delete next[invoice.invoice_id];
        else if (Object.keys(next).length < 50)
          next[invoice.invoice_id] = invoice;
      }
      return next;
    });
    setQuote(undefined);
    setError("");
  };
  const next = async () => {
    if (writing.current || uncertain) return;
    if (!selectedInvoices.length) {
      setError("Select at least one invoice.");
      return;
    }
    if (step === 0) {
      setStep(1);
      setError("");
      return;
    }
    if (!wallet || !businessId) {
      setError("Choose an active wallet in the invoice currency.");
      return;
    }
    writing.current = true;
    setBusy(true);
    setError("");
    setRefusals({});
    const invoiceIds = selectedInvoices.map((invoice) => invoice.invoice_id);
    try {
      const response = await contractorBillsService.post<BillPaymentQuote>(
        "invoices/pay",
        { invoice_ids: invoiceIds, wallet_account_id: wallet.account_id },
        businessId,
      );
      setQuote(response.data.data);
      setStep(2);
    } catch (failure) {
      const { refused, other } = refusedInvoices(failure, invoiceIds);
      if (Object.keys(refused).length) {
        // Back to the list, where each refused invoice shows why and can be
        // unticked.
        setRefusals(refused);
        setStep(0);
        setError(other.join("\n"));
      } else setError(billError(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  };
  const confirm = async (code: string) => {
    if (writing.current || !quote || !businessId || uncertain) return;
    writing.current = true;
    setProcessing(true);
    try {
      const response = await contractorBillsService.post<BillPaymentResult>(
        "invoices/pay/confirm",
        { batch_id: quote.batch_id, confirm_token: quote.confirm_token, code },
        businessId,
      );
      setResult(response.data.data);
      setOtpOpen(false);
      setQuote(undefined);
    } catch (failure) {
      const status = axios.isAxiosError(failure)
        ? failure.response?.status
        : undefined;
      if (
        axios.isAxiosError(failure) &&
        (!failure.response || status === 409 || (status && status >= 500))
      ) {
        setUncertain(true);
        setOtpOpen(false);
      } else if (status === 410 || status === 429) {
        setQuote(undefined);
        setOtpOpen(false);
        setStep(1);
        setError(billError(failure));
      } else throw new Error(billError(failure), { cause: failure });
    } finally {
      writing.current = false;
      setProcessing(false);
    }
  };
  const resend = async () => {
    if (!quote || !businessId || writing.current) return;
    writing.current = true;
    try {
      await contractorBillsService.post(
        "invoices/pay/resend-otp",
        { batch_id: quote.batch_id, confirm_token: quote.confirm_token },
        businessId,
      );
    } catch (failure) {
      throw new Error(billError(failure), { cause: failure });
    } finally {
      writing.current = false;
    }
  };
  return {
    read,
    page,
    presetLoading:
      !!origin?.hireId &&
      !!origin?.invoiceIds?.length &&
      presetResult !== originIds,
    setPage,
    available,
    selectedInvoices,
    selectedIds: Object.keys(selected),
    // An unticked invoice is no longer refused.
    refusal: (invoiceId: string) =>
      selected[invoiceId] ? refusals[invoiceId] : undefined,
    select,
    selectAll,
    currency,
    wallet,
    wallets,
    walletId,
    setWalletId: (id: string) => {
      setWalletId(id);
      setQuote(undefined);
    },
    walletsLoading: !walletData || walletData.businessId !== businessId,
    walletsError: walletData?.error,
    reloadWallets: () => {
      setWalletData(undefined);
      setWalletRevision((value) => value + 1);
    },
    step,
    next,
    back: () => {
      if (busy || processing) return;
      setError("");
      setQuote(undefined);
      if (step) setStep(step - 1);
      else
        navigate(
          origin?.returnTo?.startsWith("/contractor-bills")
            ? origin.returnTo
            : billsRoutes.payments,
        );
    },
    // While the outcome is unknown, no later action may hide why paying is
    // blocked.
    error: uncertain ? uncertainPaymentMessage : error,
    busy,
    processing,
    quote,
    otpOpen,
    requestOtp: () => {
      if (quote && Date.parse(quote.expires_at) > Date.now()) setOtpOpen(true);
      else {
        setQuote(undefined);
        setStep(1);
        setError(
          "The payment code has expired. Continue to request a new code.",
        );
      }
    },
    confirm,
    resend,
    cancelOtp: () => {
      if (!processing) setOtpOpen(false);
    },
    result,
    uncertain,
    finish: () => navigate(billsRoutes.payments),
  };
}
