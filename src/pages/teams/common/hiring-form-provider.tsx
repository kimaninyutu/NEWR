import { useEffect, useState, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { HireMetadata } from "@/utils/lib/types/hiring.types";
import { HiringMetadataContext } from "../hooks/hiring-form-context";
import Button from "@/components/shared/form/button";
import { SpinnerIcon } from "@/components/shared/icons";

export default function HiringFormProvider({
  children,
  loadingVariant = "spinner",
}: {
  children: ReactNode;
  loadingVariant?: "spinner" | "skeleton";
}) {
  const businessId = useSelector(selectBusinessId) as string;
  const [result, setResult] = useState<{
    businessId: string;
    metadata?: HireMetadata;
    error?: string;
  }>();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    hiringService.getMetadata(undefined, businessId).then(
      ({ data }) => {
        if (!cancelled) setResult({ businessId, metadata: data.data });
      },
      (error) => {
        if (!cancelled)
          setResult({ businessId, error: getErrorMessage(error) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [businessId, revision]);
  const current = result?.businessId === businessId ? result : undefined;
  if (current?.error)
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl space-y-4 p-8 body-sm text-(--color-text-error)"
      >
        <p>{current.error}</p>
        <Button
          size="SMALL"
          onClick={() => {
            setResult(undefined);
            setRevision((value) => value + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  if (!current?.metadata)
    if (loadingVariant === "skeleton")
      return (
        <div role="status" className="mt-8 space-y-3">
          <span className="sr-only">Loading hiring options…</span>
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-12 animate-pulse rounded bg-(--color-secondary)"
            />
          ))}
        </div>
      );
  if (!current?.metadata)
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center p-8"
      >
        <span aria-hidden="true">
          <SpinnerIcon className="h-8 w-8 text-(--color-icon-primary)" />
        </span>
        <span className="sr-only">Loading hiring options…</span>
      </div>
    );
  return (
    <HiringMetadataContext.Provider value={current.metadata}>
      {children}
    </HiringMetadataContext.Provider>
  );
}
