import { hiringService } from "@/api/services/hiring.service";
import {
  DOCUMENT_CATEGORIES,
  isExistingContractorFile,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import type { HireDocumentInput } from "@/utils/lib/types/hiring.types";
export const resolveDocument = async (
  value: unknown,
  category: string,
  businessId: string,
): Promise<HireDocumentInput | null> => {
  if (value instanceof File) {
    return hiringService.uploadDocument(value, category, businessId);
  }
  if (isExistingContractorFile(value)) {
    return {
      category,
      file_key: value.file_key,
      file_name: value.file_name,
      content_type: value.content_type,
      size_bytes: value.size_bytes,
    };
  }
  return null;
};

// Resolves all three compliance-step fields into the API's document shape —
// shared by the draft-save and submit paths so a draft carries the same
// selected documents as a submitted hire.
export const resolveDocuments = async (
  data: ContractorFullType,
  businessId: string,
): Promise<HireDocumentInput[]> =>
  (
    await Promise.all([
      resolveDocument(
        data.agreement_type === "standard"
          ? null
          : data.contract_agreement_file,
        DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
        businessId,
      ),
      data.require_compliance_document
        ? resolveDocument(
            data.compliance_document_file,
            DOCUMENT_CATEGORIES.COMPLIANCE,
            businessId,
          )
        : Promise.resolve(null),
      resolveDocument(
        data.additional_documents_file,
        DOCUMENT_CATEGORIES.ADDITIONAL,
        businessId,
      ),
      ...(data.additional_documents ?? [])
        .filter((document) => document.type === "file")
        .map((document) =>
          resolveDocument(
            document.file,
            DOCUMENT_CATEGORIES.ADDITIONAL,
            businessId,
          ),
        ),
    ])
  ).filter((doc): doc is HireDocumentInput => doc !== null);
