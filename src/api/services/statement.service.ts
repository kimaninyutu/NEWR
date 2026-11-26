import { apiService } from "@/utils/lib/api";
import type {
  StatementRequest,
  StatementResponse,
} from "@/utils/lib/types/statement.types";

export const statementService = {
  requestStatement: (body: StatementRequest, businessId: string) =>
    apiService.post<StatementResponse>(`/${businessId}/statements`, body),
};
