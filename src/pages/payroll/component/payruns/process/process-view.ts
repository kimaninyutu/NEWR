import type {
  PayrollFunding,
  PayrollFundingGroup,
  PayrollLine,
  PayrollProcessedRun,
  PayrollQuote,
  PayrollRun,
  PayrollRunItem,
  PayrollTotals,
} from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";

export interface PayLine {
  id: string;
  label: string;
  amount: number;
}

/** A run item with what the quote says it costs the wallet. */
export interface PayrunRow {
  item: PayrollRunItem;
  /** Undefined for someone the quote does not pay (skipped). */
  cost: number | undefined;
  /** The locked rate when paid in another currency than the wallet's. */
  rate: string | null;
}

export interface PayBreakdown {
  earnings: PayLine[];
  employeeDeductions: PayLine[];
  employerContributions: PayLine[];
}

/** What is taken from employees' pay: benefits, tax and deductions. */
export const employeeDeductions = (totals: PayrollTotals) =>
  Number(totals.benefits) + Number(totals.tax) + Number(totals.deductions);

/** The locked rate as "1 CAD = $0.7300": one wallet unit in the pay currency. */
export const rateLabel = (walletCurrency: string, group: PayrollFundingGroup) =>
  group.rate === null
    ? `1 ${walletCurrency} = ${formatMoney(1, group.currency)}`
    : `1 ${walletCurrency} = ${formatMoney(Number(group.rate), group.currency, 4)}`;

/** The wallet cost of everyone paid in `currency`. */
export const costInWallet = (funding: PayrollFunding, currency: string) =>
  funding.items
    .filter((item) => item.currency === currency)
    .reduce((sum, item) => sum + Number(item.cost), 0);

/** The wallet cost of everyone's net pay, before payout and FX fees. */
export const fundingSubtotal = (funding: PayrollFunding) =>
  funding.items.reduce((sum, item) => sum + Number(item.cost), 0);

const regions = new Intl.DisplayNames(["en"], { type: "region" });

export const countryName = (code: string | null) => (code ? (regions.of(code) ?? code) : "—");

const toPayLines = (lines: PayrollLine[], kinds: PayrollLine["kind"][]): PayLine[] =>
  lines.flatMap((line, index) =>
    kinds.includes(line.kind)
      ? [{ id: `${line.kind}-${index}`, label: line.name, amount: Number(line.amount) }]
      : [],
  );

export const toPayBreakdown = ({ lines }: PayrollRunItem): PayBreakdown => ({
  earnings: toPayLines(lines, ["earning"]),
  employeeDeductions: toPayLines(lines, ["benefit", "deduction", "tax"]),
  employerContributions: toPayLines(lines, ["employer_contribution"]),
});

/** Each item with its cost to the wallet; without a quote (it was refused) costs are unknown. */
export const toPayrunRows = (items: PayrollRunItem[], quote?: PayrollQuote): PayrunRow[] =>
  items.map((item) => {
    const funding = quote?.funding;
    const paid = funding?.items.find(({ item_id }) => item_id === item.item_id);
    const group = funding?.groups.find(({ currency }) => currency === item.currency);
    return {
      item,
      cost: paid && Number(paid.cost),
      rate: funding && group?.rate ? rateLabel(funding.currency, group) : null,
    };
  });

/** The employee table's headers; the cost column names the wallet currency once it is known. */
export const payrunEmployeeColumns = (walletCurrency?: string) => [
  "Employee",
  "Gross pay",
  "Country",
  "Deductions",
  "Net Pay",
  walletCurrency ? `Cost (${walletCurrency})` : "Cost",
];
/** A run read back after an unconfirmed code: processed once it is no longer scheduled. */
export const isProcessedRun = (run: PayrollRun): run is PayrollProcessedRun =>
  run.status !== "scheduled" && run.funding !== null;

/** A total before and after processing priced the run again, in the wallet currency. */
export interface PriceChange {
  from: number;
  to: number;
  currency: string;
}

/**
 * How the debit the business authorized changed when processing priced the
 * run again, or null if it did not. The debit is what leaves the wallet; the
 * total cost also counts tax and employer contributions that are not debited.
 */
export const priceChange = (reviewed: PayrollQuote, priced: PayrollQuote): PriceChange | null =>
  reviewed.funding.currency === priced.funding.currency &&
  Number(reviewed.funding.total_debit) === Number(priced.funding.total_debit)
    ? null
    : {
        from: Number(reviewed.funding.total_debit),
        to: Number(priced.funding.total_debit),
        currency: priced.funding.currency,
      };

/** The employees a processed run did not pay, with why. */
export const failedPayments = (run: PayrollProcessedRun) =>
  run.items.filter(({ payment }) => payment?.status === "failed");
