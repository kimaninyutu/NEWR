import { hiringService } from "@/api/services/hiring.service";
import { uploadOnce } from "../../common/upload-once";
import {
  DOCUMENT_CATEGORIES,
  isExistingContractorFile,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import type {
  HireDocumentInput,
  OnboardingDocumentInput,
} from "@/utils/lib/types/hiring.types";
export const resolveDocument = async (
  value: unknown,
  category: string,
  businessId: string,
): Promise<HireDocumentInput | null> => {
  if (value instanceof File) {
    return uploadOnce(value, `${businessId}:document:${category}`, () =>
      hiringService.uploadDocument(value, category, businessId),
    );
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
        .filter((document) => document.business_document)
        .map((document) =>
          resolveDocument(
            document.file,
            DOCUMENT_CATEGORIES.ADDITIONAL,
            businessId,
          ),
        ),
    ])
  ).filter((doc): doc is HireDocumentInput => doc !== null);

export async function resolveOnboardingDocuments(
  data: ContractorFullType,
  businessId: string,
): Promise<OnboardingDocumentInput[]> {
  const documents: OnboardingDocumentInput[] = [];
  for (const document of data.additional_documents ?? []) {
    if (document.business_document) continue;
    if (document.type === "link")
      documents.push({
        title: document.name,
        source_type: "link",
        url: document.link,
        action_required: document.action_required ?? "acknowledge",
      });
    else if (document.file instanceof File)
      documents.push({
        ...(await uploadOnce(
          document.file,
          `${businessId}:onboarding:${document.name}`,
          () =>
            hiringService.uploadOnboardingDocument(
              document.file as File,
              document.name,
              businessId,
            ),
        )),
        action_required: document.action_required ?? "upload_signed_copy",
      });
    else if (isExistingContractorFile(document.file)) {
      const { file_key, file_name, content_type, size_bytes } = document.file;
      documents.push({
        title: document.name,
        source_type: "upload",
        file_key,
        file_name,
        content_type,
        size_bytes,
        action_required: document.action_required ?? "upload_signed_copy",
      });
    }
  }
  return documents;
}
