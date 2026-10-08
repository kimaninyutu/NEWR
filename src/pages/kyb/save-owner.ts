import { State } from "country-state-city";
import { kybService } from "@/utils/lib/api";
import {
  BACK_ID_REQUIRED_DOCUMENT_TYPES,
  type BusinessOwnerType,
} from "@/utils/lib/form-validation/kyb-validation";
import { formatDateToYyyyMmDd, parsePhoneForApi } from "@/utils/utils";

type OwnerFileCategory = "id_document_front" | "id_document_back" | "proof_of_address";

async function uploadOwnerFile(
  businessId: string,
  ownerId: string,
  category: OwnerFileCategory,
  file: File,
): Promise<string> {
  const res = await kybService.getOwnerFileUrl(businessId, ownerId, { file_category: category });
  const { url, file_key, file_id, headers } = res.data.data;
  const fileKey = file_key ?? file_id;
  if (!fileKey) throw new Error(`The upload link for ${category} is missing a file key.`);
  const upload = await fetch(url, { method: "PUT", headers, body: file });
  if (!upload.ok) throw new Error(`Failed to upload the ${category.replace(/_/g, " ")}.`);
  return fileKey;
}

function toOwnerPayload(owner: BusinessOwnerType) {
  return {
    first_name: owner.first_name,
    last_name: owner.last_name,
    ownership_percentage: parseFloat(owner.ownership_percentage),
    email: owner.email,
    ...(owner.phone ? parsePhoneForApi(owner.phone) : { phone: null }),
    dob: formatDateToYyyyMmDd(owner.dob) as string,
    nationality: owner.nationality,
    id_document_type: owner.id_document_type,
    id_document_number: owner.id_document_number || null,
    id_expiry_date: formatDateToYyyyMmDd(owner.id_expiry_date) || null,
    street: owner.street || null,
    city: owner.city || null,
    state: State.getStateByCodeAndCountry(owner.state || "", owner.country || "")?.name || owner.state || null,
    zip_code: owner.zip_code || null,
    country: owner.country || null,
    is_beneficial_owner: owner.is_beneficial_owner ?? true,
    is_signer: owner.is_signer ?? true,
    has_control: owner.has_control ?? true,
    is_director: owner.is_director ?? false,
    title: owner.title || null,
  };
}

/**
 * Creates or updates one owner, then uploads and registers any newly picked files.
 * `owner` is updated in place as each step succeeds (owner_id, file ids), so when a later step
 * fails the caller still has the saved owner_id and a retry updates instead of re-creating.
 */
export async function saveOwner(businessId: string, owner: BusinessOwnerType): Promise<void> {
  const payload = toOwnerPayload(owner);
  if (owner.owner_id) {
    await kybService.updateBusinessOwner(businessId, owner.owner_id, payload);
  } else {
    owner.owner_id = (await kybService.submitBusinessOwners(businessId, payload)).data.data.owner_id;
  }
  const ownerId = owner.owner_id;

  const picked: Array<[OwnerFileCategory, File | null | undefined]> = [
    ["id_document_front", owner.idDocument],
    ["id_document_back", BACK_ID_REQUIRED_DOCUMENT_TYPES.includes(owner.id_document_type) ? owner.idDocumentBack : null],
    ["proof_of_address", owner.proofOfAddress],
  ];
  const uploads: Partial<Record<OwnerFileCategory, string>> = {};
  for (const [category, file] of picked) {
    if (file instanceof File) uploads[category] = await uploadOwnerFile(businessId, ownerId, category, file);
  }
  if (Object.keys(uploads).length === 0) return;

  await kybService.registerOwnerFiles(businessId, ownerId, uploads);
  // Keep a local preview so editing this owner later still shows the uploaded image.
  if (uploads.id_document_front && owner.idDocument) {
    owner.id_document_front_file_id = uploads.id_document_front;
    owner.id_document_front_url = URL.createObjectURL(owner.idDocument);
  }
  if (uploads.id_document_back && owner.idDocumentBack) {
    owner.id_document_back_file_id = uploads.id_document_back;
    owner.id_document_back_url = URL.createObjectURL(owner.idDocumentBack);
  }
  if (uploads.proof_of_address) owner.proof_of_address_file_id = uploads.proof_of_address;
  owner.idDocument = null;
  owner.idDocumentBack = null;
  owner.proofOfAddress = null;
}
