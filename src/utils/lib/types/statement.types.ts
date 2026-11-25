export type StatementStatus = "pending" | "completed" | "failed";

export interface Statement {
  statement_id: string;
  account_id: string;
  currency: string;
  start_date: string;
  end_date: string;
  timezone: string;
  status: StatementStatus;
  opening_balance: string | null;
  closing_balance: string | null;
  total_credits: string | null;
  total_debits: string | null;
  transaction_count: number | null;
  download_url: string | null;
  download_url_expires_at: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface StatementRequest {
  account_id: string;
  start_date: string;
  end_date: string;
  timezone: string;
}

export interface StatementListData {
  results: Statement[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface StatementResponse<T> {
  status: "success" | "error";
  message: string;
  code?: number;
  data: T;
}
