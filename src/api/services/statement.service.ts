import { apiService } from "@/utils/lib/api";
import type {
  Statement,
  StatementListData,
  StatementRequest,
  StatementResponse,
} from "@/utils/lib/types/statement.types";

export const statementService = {
  requestStatement: (body: StatementRequest, businessId: string) =>
    apiService.post<StatementResponse<Statement>>(
      `/${businessId}/statements`,
      body,
    ),

  getStatements: (
    query: { account_id: string; limit?: number },
    businessId: string,
  ) =>
    apiService.get<StatementResponse<StatementListData>>(
      `/${businessId}/statements`,
      { params: { ...query } },
    ),

  getStatementById: (statementId: string, businessId: string) =>
    apiService.get<StatementResponse<Statement>>(
      `/${businessId}/statements/${statementId}`,
    ),
};
