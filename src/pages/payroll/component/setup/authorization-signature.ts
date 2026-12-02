import { payrollService } from "@/api/services/payroll.service";
import type { PayrollAuthorizationSignature } from "@/utils/lib/types/payroll.types";

/** The API accepts drawn signatures as PNG files up to 1 MB. */
export const SIGNATURE_MAX_BYTES = 1024 * 1024;
const PNG = "image/png";

export const isAcceptedSignatureFile = (file: File) =>
  file.type === PNG && file.size > 0 && file.size <= SIGNATURE_MAX_BYTES;

interface UploadSlot {
  upload_url: string;
  file_key: string;
  method: string;
  headers: Record<string, string>;
}

export interface SignatureDetails {
  signerName: string;
  signerTitle: string;
  /** What the pad holds: a PNG data URL when drawn, the name when typed. */
  padSignature: string | null;
  /** An uploaded PNG, used in place of the pad. */
  uploadedFile: File | null;
}

/**
 * The body for POST settings/authorization. A drawn or uploaded signature is
 * first uploaded to the presigned slot the API hands out, and sent by its key.
 */
export async function buildAuthorizationSignature(
  details: SignatureDetails,
  businessId: string,
): Promise<PayrollAuthorizationSignature> {
  const signer = {
    signer_name: details.signerName.trim(),
    signer_title: details.signerTitle.trim() || undefined,
    authorized: true as const,
  };
  const drawn = details.padSignature?.startsWith(`data:${PNG};base64,`);
  if (!details.uploadedFile && !drawn) {
    const typed = details.padSignature?.trim();
    if (!typed) throw new Error("Add your signature.");
    return { ...signer, signature_type: "typed", typed_signature: typed };
  }

  const file =
    details.uploadedFile ??
    new File([await (await fetch(details.padSignature!)).blob()], "signature.png", { type: PNG });
  if (!isAcceptedSignatureFile(file)) throw new Error("Upload your signature as a PNG of up to 1 MB.");

  const slot = await payrollService.post<UploadSlot>(
    "settings/authorization/presigned-url",
    { file_name: file.name, content_type: PNG, size_bytes: file.size },
    businessId,
  );
  const { upload_url, file_key, method, headers } = slot.data.data;
  // The slot is on the storage provider, not our API: no auth header.
  const uploaded = await fetch(upload_url, { method, headers, body: file });
  if (!uploaded.ok) throw new Error("Your signature could not be uploaded. Try again.");

  return {
    ...signer,
    signature_type: "drawn",
    file_key,
    file_name: file.name,
    content_type: PNG,
    size_bytes: file.size,
  };
}
