import { formatMoney } from "../../common/format-money";
import { compactMoney } from "./reports-view";

const compactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

/**
 * Shared axis styling for the report charts. Amounts are in `currency`, or
 * plain numbers when there is none yet (loading, or a year with no payroll).
 */
export const chartAxis = (currency: string | undefined, hasData: boolean) => ({
  tick: { fill: "#1D1A27", fontSize: 11 },
  /** No value labels on an empty chart: there is nothing to scale. */
  valueTick: hasData ? { fill: "#1D1A27", fontSize: 11 } : false,
  /** An empty chart still draws its grid. */
  valueDomain: [0, (max: number) => (max > 0 ? max : 1)] as [number, (max: number) => number],
  formatValue: (value: number) => (currency ? compactMoney(value, currency) : compactNumber(value)),
  formatTooltip: (value: unknown) =>
    currency ? formatMoney(Number(value), currency, 2) : compactNumber(Number(value)),
});
