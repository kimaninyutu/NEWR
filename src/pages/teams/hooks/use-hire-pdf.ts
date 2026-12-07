import { useEffect, useState } from "react";
import { hiringService } from "@/api/services/hiring.service";
import { getErrorMessage } from "@/utils/lib/error-utils";

export function useHirePdf(
  hireId: string | null,
  businessId: string,
  kind: "agreement" | "addendum" | "upload",
  previewData?: Record<string, unknown>,
) {
  const [revision, setRevision] = useState(0);
  const resourceKey = JSON.stringify([hireId, businessId, kind, previewData]);
  const key = JSON.stringify([resourceKey, revision]);
  const [result, setResult] = useState<{
    key: string;
    resourceKey: string;
    url?: string;
    error?: string;
  }>();
  useEffect(() => {
    let cancelled = false;
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      try {
        let url: string | undefined;
        let expires: string | undefined;
        if (previewData) {
          const { data } = await hiringService.previewAgreement(previewData, businessId);
          url = data.data.url;
          expires = data.data.expires_at;
        } else if (hireId && kind === "upload") {
          const { data } = await hiringService.getHire(hireId, businessId);
          const document =
            data.data.hire.agreement?.document ??
            data.data.hire.documents?.find(
              (item) => item.category === "contract_agreement",
            );
          url = document?.download_url;
          expires = document?.download_url_expires_at;
        } else if (hireId) {
          const { data } = await (kind === "addendum"
            ? hiringService.getAddendumPdf(hireId, businessId)
            : hiringService.getAgreementPdf(hireId, businessId));
          url = data.data.url;
          expires = data.data.expires_at;
        } else {
          throw new Error("Agreement preview data is unavailable.");
        }
        if (!url) throw new Error("The agreement is not available yet.");
        if (cancelled) return;
        setResult({ key, resourceKey, url });
        const delay = expires
          ? new Date(expires).getTime() - Date.now() - 5000
          : 0;
        if (delay > 0)
          expiryTimer = setTimeout(
            () => setRevision((value) => value + 1),
            delay,
          );
      } catch (error) {
        if (!cancelled)
          setResult((previous) => ({
            key,
            resourceKey,
            url:
              previous?.resourceKey === resourceKey
                ? previous.url
                : undefined,
            error: getErrorMessage(error),
          }));
      }
    }
    void load();
    return () => {
      cancelled = true;
      clearTimeout(expiryTimer);
    };
  }, [hireId, businessId, kind, key, previewData]);
  const current =
    result?.key === key
      ? result
      : result?.resourceKey === resourceKey
        ? result
        : undefined;
  return {
    url: current?.url,
    error: current?.error,
    loading: !current?.url && !current?.error,
    retry: () => setRevision((value) => value + 1),
  };
}
