import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, ChevronDownIcon } from "@/components/shared/icons";
import Button from "@/components/shared/form/button";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { isWalletPending, walletService } from "@/api/services/wallet.service";
import { useToast } from "@/utils/hooks/useToast";
import { useModal } from "@/utils/hooks/useModal";
import { classifyWalletActionError } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import WalletUSD from "./wallet-usd/wallet-use";
import { setPendingVerification } from "./wallet-usd/pending-wallet-currency";
import WalletApproved from "@/components/common/wallet-status/wallet-approved";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import CadUnavailableModal from "./cad-unavailable-modal";
import { isCadPaused } from "./cad-paused";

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
  const { closeModal, openModal } = useModal();
  const { showError, showSuccess } = useToast();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selected, setSelected] = useState<{
    currency: string;
    code: string;
    symbol: string;
  } | null>(null);
  const [step, setStep] = useState<"select" | "success">("select");
  const [createdWallet, setCreatedWallet] = useState<WalletData | null>(null);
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
  const isGlobalSelection =
    !!selected && GLOBAL_CURRENCIES.includes(selected.code);
  const blockedByPermission = isGlobalSelection && !verification?.can_manage;

  const handleCreate = () => {
    if (!selected) return;
    if (blockedByPermission) return;
    if (isCadPaused(selected.code)) {
      openModal(<CadUnavailableModal />);
      return;
    }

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
          setCreatedWallet(data);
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

  if (step === "success") {
    return (
      <WalletApproved
        currency={selected?.code ?? "USD"}
        walletId={createdWallet?.account_id}
        balance={Number(createdWallet?.balance ?? 0)}
      />
    );
  }

  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <div>
          <h2 className="h6 text-(--color-text-heading)">Add New Wallet</h2>
          <p className="body-sm text-(--color-text-caption) mt-1">
            Set up a new currency wallet
          </p>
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
    </div>
  );
};

export default AddWalletModal;
