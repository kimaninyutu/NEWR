import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, ChevronDownIcon } from "@/components/shared/icons";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { isWalletPending, walletService } from "@/api/services/wallet.service";
import { useToast } from "@/utils/hooks/useToast";
import { useModal } from "@/utils/hooks/useModal";
import { classifyWalletActionError } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import WalletUSD from "./wallet-usd/wallet-use";
import { setPendingVerification } from "./wallet-usd/pending-wallet-currency";

const ALL_CURRENCIES = [
  { currency: "United States Dollars", code: "USD", symbol: "$" },
  { currency: "British Pounds", code: "GBP", symbol: "£" },
  { currency: "Nigerian Naira", code: "NGN", symbol: "₦" },
  { currency: "Canadian Dollar", code: "CAD", symbol: "C$" },
  { currency: "Euros", code: "EUR", symbol: "€" },
];

interface AddWalletModalProps {
  existingCurrencies?: string[];
  onCreate?: (currency: {
    currency: string;
    code: string;
    symbol: string;
  }) => void;
}

const AddWalletModal = ({
  onCreate,
  existingCurrencies = [],
}: AddWalletModalProps) => {
  const navigate = useNavigate();
  const { closeModal, openModal } = useModal();
  const { showError, showSuccess } = useToast();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selected, setSelected] = useState<{
    currency: string;
    code: string;
    symbol: string;
  } | null>(null);
  const [step, setStep] = useState<"select" | "success">("select");
  const [retryAfter, setRetryAfter] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [dropdownRect, setDropdownRect] = useState<DOMRect | null>(null);

  const businessId = useSelector(selectBusinessId);

  const { queryFn: createWalletFn, loading: creating } = useRequest(
    walletService.createWallet,
    businessId as string,
  );
  const { queryFn: fetchVerification, data: verification } = useRequest(
    walletService.getWalletVerification,
    businessId as string,
  );

  useEffect(() => {
    fetchVerification(undefined, {});
  }, []);

  // Currencies the user doesn't have a wallet for yet
  const availableCurrencies = ALL_CURRENCIES.filter(
    (c) => !existingCurrencies.includes(c.code),
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideTrigger = dropdownRef.current?.contains(target);
      const insideList = listRef.current?.contains(target);
      if (!insideTrigger && !insideList) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // 429 cooldown countdown — ticks retryAfter down to 0 then clears it.
  useEffect(() => {
    if (retryAfter === null) return;
    const timer = setTimeout(() => {
      setRetryAfter((s) => (s !== null && s > 1 ? s - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [retryAfter]);

  const handleClose = () => {
    setStep("select");
    setSelected(null);
    setDropdownOpen(false);
    closeModal();
  };
  const GLOBAL_CURRENCIES = ["USD", "GBP", "EUR"];

  // Global wallets: only a super_admin (can_manage) may request one or
  // receive a hosted link — regular admins may only view status. Block
  // by default until verification has loaded, since the safe default is
  // to not let an unconfirmed caller submit a request.
  const isGlobalSelection = !!selected && GLOBAL_CURRENCIES.includes(selected.code);
  const blockedByPermission = isGlobalSelection && !verification?.can_manage;

  const handleCreate = () => {
    if (!selected) return;
    if (blockedByPermission) return;

    const currencyStatus = GLOBAL_CURRENCIES.includes(selected.code)
      ? verification?.currencies[selected.code as "USD" | "GBP" | "EUR"]
      : undefined;
    const needsHostedFlow =
      GLOBAL_CURRENCIES.includes(selected.code) &&
      currencyStatus?.status !== "approved";

    if (needsHostedFlow) {
      openModal(
        <WalletUSD
          currency={selected.code as "USD" | "GBP" | "EUR"}
          onCreated={() => onCreate?.(selected)}
        />,
      );
      return;
    }

    createWalletFn(
      { currency: selected.code },
      {
        onSuccess: (data, message) => {
          if (isWalletPending(data)) {
            const { terms_url, verification_url } = data.verification.action;
            const nextUrl = terms_url ?? verification_url;
            if (nextUrl) {
              setPendingVerification(
                selected.code as "USD" | "GBP" | "EUR",
                terms_url ? verification_url : null,
              );
              window.location.href = nextUrl;
            }
            return;
          }
          onCreate?.(selected);
          showSuccess(message!);
          setStep("success");
        },
        onError: (_, __, rawError) => {
          const { message, alreadyExists, retryAfterSeconds } =
            classifyWalletActionError(rawError);
          showError(message);
          if (alreadyExists) onCreate?.(selected);
          if (retryAfterSeconds) setRetryAfter(retryAfterSeconds);
        },
      },
    );
  };

  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <div>
          <h2 className="h6 text-(--color-text-heading)">
            {step === "success" ? "Wallet Created" : "Add New Wallet"}
          </h2>
          {step === "select" && (
            <p className="body-sm text-(--color-text-caption) mt-1">
              Set up a new currency wallet
            </p>
          )}
        </div>
        <button
          onClick={handleClose}
          type="button"
          aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      {existingCurrencies.length > 0 && (
        <div className="px-6 my-6">
          <p className="body-sm text-(--color-text-body)">
            You already have {existingCurrencies.join(", ")} wallet
            {existingCurrencies.length === 1 ? "" : "s"}.
          </p>
        </div>
      )}

      {/* ── Body ── */}
      {step === "select" ? (
        <div className="px-6 pb-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="body-sm-semibold text-(--color-text-body)">
              Select Wallet Currency
            </label>
            <div className="relative" ref={dropdownRef}>
              <button
                ref={triggerRef}
                onClick={() => {
                  const rect =
                    triggerRef.current?.getBoundingClientRect() ?? null;
                  setDropdownRect(rect);
                  setDropdownOpen((o) => !o);
                }}
                className="w-full flex items-center justify-between border border-[#EEEEF4] rounded px-3 py-2.5 text-left body-sm text-(--color-text-disabled) transition-colors">
                <span className={selected ? "text-(--color-text-body)" : ""}>
                  {selected
                    ? `${selected.currency} (${selected.code})`
                    : "Currency"}
                </span>
                <span
                  className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}>
                  <ChevronDownIcon />
                </span>
              </button>

              {dropdownOpen &&
                dropdownRect &&
                createPortal(
                  <div
                    style={{
                      position: "fixed",
                      top: dropdownRect.bottom + 4,
                      left: dropdownRect.left,
                      width: dropdownRect.width,
                      zIndex: 9999,
                    }}
                    className="bg-white border border-[#EEEEF4] rounded shadow-lg"
                    ref={listRef}>
                    {availableCurrencies.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setSelected(c);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 body-sm transition-colors ${
                          selected?.code === c.code
                            ? "bg-(--color-surface-page) text-(--color-text-body) font-medium"
                            : "text-(--color-text-caption) hover:bg-(--color-surface-page)"
                        }`}>
                        {c.currency} ({c.code})
                      </button>
                    ))}
                  </div>,
                  document.body,
                )}
            </div>
          </div>

          {blockedByPermission && (
            <p className="body-xs text-(--color-text-warning)">
              Only a super admin can request a {selected?.code} wallet. Ask a
              super admin on your workspace to set this up.
            </p>
          )}

          {/* Footer buttons */}
          <div className="flex justify-between items-center pt-1 gap-3">
            <Button color="WHITE" onClick={handleClose} className="flex-1">
              Cancel
            </Button>
            <Button
              disabled={
                !selected ||
                creating ||
                retryAfter !== null ||
                blockedByPermission
              }
              onClick={handleCreate}
              className="flex-1.5">
              {creating
                ? "Creating…"
                : retryAfter !== null
                  ? `Try again in ${retryAfter}s`
                  : "Create Wallet"}
            </Button>
          </div>
        </div>
      ) : (
        /* ── Success State ── */
        <div className="px-6 pb-6 flex flex-col gap-5">
          {/* Checkmark */}
          <div className="flex justify-center my-8">
            <div className="relative flex items-center justify-center w-50 h-50">
              <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
              <div className="absolute w-40 h-40 rounded-full shadow-lg opacity-80"></div>
              <div className="absolute w-30 h-30 rounded-full shadow-lg"></div>

              <div className="relative w-20 h-20 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <p className="body-sm text-(--color-text-body) text-start -mt-1">
            Your wallet has been created successfully. Activation is in progress
            and will be completed shortly
          </p>

          {/* New wallet preview card */}
          <div className="border border-[#EEEEF4] rounded-lg px-4 py-3 gap-3 my-4">
            <div className="flex items-center gap-1">
              <span className="body-md font-semibold text-(--color-text-caption)">
                {selected?.symbol}
              </span>
              <p className="body-md font-semibold text-(--color-text-body)">
                {selected?.currency} ({selected?.code})
              </p>
            </div>
            <p className="body-sm text-(--color-text-caption) mt-1">
              <span className=" text-(--color-text-caption)">
                Available Balance:{" "}
              </span>

              <FormatCurrency
                amount={0}
                code={selected?.code ?? "USD"}
                className="text-(--color-text-active) body-sm-semibold"
              />
            </p>
          </div>

          {/* Footer buttons */}
          <div className="flex gap-3 pt-1">
            <Button
              color="WHITE"
              className="flex-1 border border-[#EEEEF4] text-(--color-text-body)"
              onClick={() => navigate(`/accounts`)}>
              View Details
            </Button>
            <Button className="flex-1" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddWalletModal;
