import { hiringService } from "@/api/services/hiring.service";
import type { HireSignatureInput } from "@/utils/lib/types/hiring.types";

export interface SigningDetails {
  full_name: string;
  position: string;
  signature: string;
  mode: "draw" | "type";
}

export async function buildHireSignature(
  details: SigningDetails,
  hireId: string,
  businessId: string,
  addendum = false,
  importSignature = false,
): Promise<HireSignatureInput> {
  if (!details.full_name.trim() || !details.signature.trim())
    throw new Error("Enter your name and signature.");
  const signer = {
    signer_name: details.full_name.trim(),
    signer_title: details.position.trim() || undefined,
    authorized: true as const,
  };
  if (details.mode === "type")
    return {
      ...signer,
      signature_type: "typed",
      typed_signature: details.signature.trim(),
    };
  if (!details.signature.startsWith("data:image/png;base64,"))
    throw new Error("Draw your signature again.");
  const blob = await (await fetch(details.signature)).blob();
  const file = new File([blob], "signature.png", { type: "image/png" });
  const upload = importSignature
    ? await hiringService.uploadImportSignature(hireId, file, businessId)
    : await hiringService.uploadSignature(hireId, file, businessId, addendum);
  return { ...signer, signature_type: "drawn", ...upload };
}
