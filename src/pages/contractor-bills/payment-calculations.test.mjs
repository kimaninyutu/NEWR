import test from "node:test";
import assert from "node:assert/strict";
import {
  paymentTotal,
  balanceAfterPayment,
  paymentSelectionError,
} from "./payment-calculations.ts";

const invoice = (amount, extra = {}) => ({
  id: "invoice",
  contractId: "contract",
  contractor: "Contractor",
  dueDate: "2026-12-31",
  periodStart: "2026-10-01",
  periodEnd: "2026-10-31",
  amount,
  currency: "CAD",
  status: "Unpaid",
  ...extra,
});
const wallet = {
  id: "cad",
  name: "Canadian Dollar",
  currency: "CAD",
  balance: 23000,
  active: true,
};

test("selected invoice totals and the remaining wallet balance match the design", () => {
  const selected = [188, 275, 392, 480, 584].map((value) => invoice(value));
  assert.equal(paymentTotal(selected), 1919);
  assert.equal(
    balanceAfterPayment(wallet.balance, paymentTotal(selected)),
    21081,
  );
});
test("money calculations use integer cents, including an exact-balance payment", () => {
  const selected = [invoice(0.1), invoice(0.2)];
  assert.equal(paymentTotal(selected), 0.3);
  assert.equal(balanceAfterPayment(0.3, paymentTotal(selected)), 0);
  assert.equal(
    paymentSelectionError(selected, { ...wallet, balance: 0.3 }),
    undefined,
  );
});
test("empty, already-paid, and invalid amounts cannot be paid", () => {
  assert.match(paymentSelectionError([], wallet), /Select at least one/);
  assert.match(
    paymentSelectionError([invoice(1, { status: "Paid" })], wallet),
    /cannot be paid again/,
  );
  for (const value of [0, -1, NaN, Infinity])
    assert.match(
      paymentSelectionError([invoice(value)], wallet),
      /greater than zero/,
    );
});
test("inactive wallets, insufficient balances, and unquoted currency conversions are rejected", () => {
  assert.match(paymentSelectionError([invoice(100)], undefined), /active/);
  assert.match(
    paymentSelectionError([invoice(100)], { ...wallet, active: false }),
    /active/,
  );
  assert.match(
    paymentSelectionError([invoice(100)], { ...wallet, balance: 99 }),
    /insufficient/,
  );
  assert.match(
    paymentSelectionError([invoice(100)], { ...wallet, currency: "USD" }),
    /CAD wallet/,
  );
});
