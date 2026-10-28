import { format, parseISO } from "date-fns";
import type { Currency } from "./types";

export const amount = (value: number, decimals = 0) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
export const dollars = (value: number, decimals = 2) =>
  `$${amount(value, decimals)}`;
export const currencyAmount = (
  value: number,
  currency: Currency,
  decimals = 0,
) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
export const walletMoney = (value: number, currency: Currency) =>
  `${{ CAD: "C$", GBP: "£", USD: "$", NGN: "₦" }[currency]}${amount(value, 2)}`;
export const date = (value: string, pattern = "dd/MM/yyyy") =>
  format(parseISO(value), pattern);
