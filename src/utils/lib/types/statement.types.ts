export interface StatementRequest {
  account_id: string;
  start_date: string;
  end_date: string;
  timezone: string;
}

export interface StatementResponse {
  status: "success" | "error";
  message: string;
  code?: number;
  data: null;
}
