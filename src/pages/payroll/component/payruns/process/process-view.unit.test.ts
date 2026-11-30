import { describe, expect, it } from "vitest";
import { makeFunding, makeQuote, makeRunItem, makeTotals } from "@/test/factories/payroll";
import {
  costInWallet,
  countryName,
  employeeDeductions,
  fundingSubtotal,
  priceChange,
  rateLabel,
  toPayBreakdown,
  toPayrunRows,
} from "./process-view";

const usdGroup = {
  ...makeFunding().groups[0],
  currency: "USD",
  rate: "0.7300",
};
const funding = makeFunding({
  groups: [makeFunding().groups[0], usdGroup],
  items: [
    { item_id: "item_01", hire_id: "hire_03", currency: "CAD", net: "8870.0000", cost: "8870.0000" },
    { item_id: "item_02", hire_id: "hire_04", currency: "USD", net: "5000.0000", cost: "6849.3200" },
    { item_id: "item_04", hire_id: "hire_06", currency: "USD", net: "100.0000", cost: "136.9900" },
  ],
});

describe("employeeDeductions", () => {
  it("adds up what is taken from employees' pay: benefits, tax and deductions", () => {
    expect(
      employeeDeductions(makeTotals({ benefits: "80.0000", tax: "2100.0000", deductions: "150.0000" })),
    ).toBe(2330);
  });
});

describe("rateLabel", () => {
  it("reads the locked rate as 1 wallet unit in the pay currency", () => {
    expect(rateLabel("CAD", usdGroup)).toBe("1 CAD = $0.7300");
  });

  it("shows one to one for the wallet's own currency", () => {
    expect(rateLabel("CAD", makeFunding().groups[0])).toBe("1 CAD = $1");
  });
});

describe("costInWallet", () => {
  it("adds up the wallet cost of everyone paid in a currency", () => {
    expect(costInWallet(funding, "USD")).toBeCloseTo(6986.31);
    expect(costInWallet(funding, "CAD")).toBe(8870);
  });
});

describe("fundingSubtotal", () => {
  it("is the wallet cost of everyone's net pay, before fees", () => {
    expect(fundingSubtotal(funding)).toBeCloseTo(15856.31);
  });
});

describe("countryName", () => {
  it("names a country from its ISO code", () => {
    expect(countryName("CA")).toBe("Canada");
    expect(countryName("US")).toBe("United States");
  });

  it("shows a dash when the hire has no country", () => {
    expect(countryName(null)).toBe("—");
  });
});

describe("toPayBreakdown", () => {
  it("groups an item's lines the way the breakdown shows them", () => {
    const breakdown = toPayBreakdown(makeRunItem());

    expect(breakdown.earnings.map(({ label, amount }) => [label, amount])).toEqual([
      ["Salary", 10000],
      ["Commission", 200],
    ]);
    // Benefits and tax are both taken from the employee's pay.
    expect(breakdown.employeeDeductions.map(({ label }) => label)).toEqual([
      "Alliance HMO",
      "Income tax withheld",
    ]);
    expect(breakdown.employerContributions.map(({ label, amount }) => [label, amount])).toEqual([
      ["Alliance HMO", 160],
    ]);
  });

  it("gives every line a unique id", () => {
    const { earnings, employeeDeductions, employerContributions } = toPayBreakdown(makeRunItem());
    const ids = [...earnings, ...employeeDeductions, ...employerContributions].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("toPayrunRows", () => {
  const quote = makeQuote({ funding });
  const grace = makeRunItem({ item_id: "item_02", currency: "USD" });
  const alan = makeRunItem({ item_id: "item_03", status: "skipped" });

  it("prices each paid item in the wallet currency, with the rate when converted", () => {
    const [ada, paidInUsd] = toPayrunRows([makeRunItem(), grace], quote);

    expect(ada).toMatchObject({ cost: 8870, rate: null });
    expect(paidInUsd).toMatchObject({ cost: 6849.32, rate: "1 CAD = $0.7300" });
  });

  it("leaves the cost out for someone the quote does not pay", () => {
    expect(toPayrunRows([alan], quote)[0].cost).toBeUndefined();
  });
});

describe("priceChange", () => {
  const reviewed = makeQuote();

  it("is null when processing priced the run as reviewed", () => {
    expect(priceChange(reviewed, makeQuote())).toBeNull();
  });

  it("names the locked total cost before and after when it changed", () => {
    const priced = makeQuote({ locked_totals: makeTotals({ total_cost: "10500.0000" }) });

    expect(priceChange(reviewed, priced)).toEqual({
      from: 10360,
      to: 10500,
      currency: "CAD",
    });
  });

  it("names the debit when only the fees changed", () => {
    const priced = makeQuote({ funding: makeFunding({ total_debit: "8873.0000" }) });

    expect(priceChange(reviewed, priced)).toEqual({ from: 8871.5, to: 8873, currency: "CAD" });
  });
});
