export interface Account {
    id: string;
    currency: string;
    code: string;
    symbol: string;
    status: string;
    available_balance: number;
    ledger_balance: number;
}