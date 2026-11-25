import { hiringService } from "@/api/services/hiring.service";
import { uploadOnce } from "../../common/upload-once";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import type { OnboardingDocumentInput } from "@/utils/lib/types/hiring.types";
export const buildOnboardingDocuments = async (
  data: EmployeeCompanyFullType,
  businessId: string,
): Promise<OnboardingDocumentInput[]> => {
  const documents: OnboardingDocumentInput[] = [];
  for (const doc of data.documents ?? []) {
    if (doc.type === "file" && doc.file instanceof File) {
      documents.push({
        ...(await uploadOnce(
          doc.file,
          `${businessId}:onboarding:${doc.name}`,
          () =>
            hiringService.uploadOnboardingDocument(
              doc.file as File,
              doc.name,
              businessId,
            ),
        )),
        action_required: doc.action_required ?? "upload_signed_copy",
      });
    } else if (doc.type === "file" && doc.file_key) {
      // Already uploaded on a previous save of this draft — pass the
      // existing reference through instead of re-uploading it.
      documents.push({
        title: doc.name,
        source_type: "upload",
        action_required: doc.action_required ?? "upload_signed_copy",
        file_key: doc.file_key,
        file_name: doc.file_name,
        content_type: doc.content_type,
        size_bytes: doc.size_bytes,
      });
    } else if (doc.type === "link" && doc.link) {
      documents.push({
        title: doc.name,
        source_type: "link",
        action_required: doc.action_required ?? "acknowledge",
        url: doc.link,
      });
    }
  }
  return documents;
};
