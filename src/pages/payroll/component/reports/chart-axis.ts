import { formatMoney } from "../../common/format-money";
import { compactMoney } from "./reports-view";

/** Shared axis styling for the report charts, in the chosen currency. */
export const chartAxis = (currency: string) => ({
  tick: { fill: "#1D1A27", fontSize: 11 },
  formatValue: (value: number) => compactMoney(value, currency),
  formatTooltip: (value: unknown) => formatMoney(Number(value), currency, 2),
});
