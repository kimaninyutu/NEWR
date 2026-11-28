import { describe, expect, it } from "vitest";
import { makePayrollEmployee, makeRunItem } from "@/test/factories/payroll";
import { toEmployeeRow, toPayLines, toUnpricedEmployeeRow } from "./schedule-view";

describe("toEmployeeRow", () => {
  it("keeps the run item so the row can be skipped or adjusted", () => {
    expect(toEmployeeRow(makeRunItem())).toMatchObject({
      id: "hire_03",
      hireId: "hire_03",
      itemId: "item_01",
      skipped: false,
      netPay: "8870.0000",
      currency: "CAD",
    });
  });

  it("marks a skipped item", () => {
    expect(toEmployeeRow(makeRunItem({ status: "skipped" })).skipped).toBe(true);
  });

  it("keeps an item whose employee the API no longer returns, without a hire to act on", () => {
    expect(toEmployeeRow(makeRunItem({ employee: null }))).toMatchObject({
      id: "item_01",
      hireId: null,
      itemId: "item_01",
      name: "Removed employee",
    });
  });
});

describe("toUnpricedEmployeeRow", () => {
  it("has no run item before the schedule has a run", () => {
    expect(toUnpricedEmployeeRow(makePayrollEmployee(), "USD")).toMatchObject({
      id: "hire_03",
      hireId: "hire_03",
      itemId: null,
      skipped: false,
      netPay: "0",
      currency: "CAD",
    });
  });
});

describe("toPayLines", () => {
  it("lists one kind of line in the item's currency", () => {
    expect(toPayLines(makeRunItem(), "earning")).toEqual([
      {
        id: "base-0",
        label: "Salary",
        amount: "10000.0000",
        currency: "CAD",
        adjustmentId: undefined,
      },
      {
        id: "adj_01",
        label: "Commission",
        amount: "200.0000",
        currency: "CAD",
        adjustmentId: "adj_01",
      },
    ]);
  });

  it("only gives adjustment lines an adjustment id", () => {
    const benefits = toPayLines(makeRunItem(), "benefit");
    expect(benefits).toHaveLength(1);
    expect(benefits[0].adjustmentId).toBeUndefined();
    expect(toPayLines(makeRunItem(), "tax")[0].adjustmentId).toBe("adj_02");
  });

  it("keeps the ids unique when two fixed lines share a source", () => {
    const item = makeRunItem({
      lines: [
        { kind: "deduction", name: "Pension", amount: "50.0000", source: "hire_deduction" },
        { kind: "deduction", name: "Union dues", amount: "20.0000", source: "hire_deduction" },
      ],
    });
    const ids = toPayLines(item, "deduction").map(({ id }) => id);
    expect(new Set(ids).size).toBe(2);
  });

  it("returns nothing for a kind the item has no lines of", () => {
    expect(toPayLines(makeRunItem(), "deduction")).toEqual([]);
  });
});
