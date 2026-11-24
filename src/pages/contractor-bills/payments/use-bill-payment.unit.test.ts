import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { refusedInvoices } from "./use-bill-payment";

// A 422 from the pay quote, shaped as Hiring_API.md "Pay invoices: start".
function refusal(errors: Record<string, string>) {
  const response = {
    status: 422,
    statusText: "Unprocessable Entity",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: {
      message: "Please check the highlighted fields and try again.",
      data: { errors },
    },
  } as AxiosResponse;
  return new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    undefined,
    null,
    response,
  );
}

describe("refusedInvoices", () => {
  const minimum = "CAD 20.00 is below the CAD 50.00 minimum payment.";

  it("reads each refused invoice of a batch from invoice_ids.{id}", () => {
    expect(
      refusedInvoices(refusal({ "invoice_ids.invoice_02": minimum }), [
        "invoice_04",
        "invoice_02",
      ]),
    ).toEqual({ refused: { invoice_02: minimum }, other: [] });
  });

  it("reads a single invoice's refusal from amount", () => {
    expect(
      refusedInvoices(refusal({ amount: minimum }), ["invoice_02"]),
    ).toEqual({ refused: { invoice_02: minimum }, other: [] });
  });

  it("does not pin an amount error on one invoice of a batch", () => {
    expect(
      refusedInvoices(refusal({ amount: minimum }), [
        "invoice_04",
        "invoice_02",
      ]),
    ).toEqual({ refused: {}, other: [minimum] });
  });

  it("keeps errors for invoices that were not sent and other fields apart", () => {
    expect(
      refusedInvoices(
        refusal({
          "invoice_ids.INVOICE_X": "Invoice not found.",
          wallet_account_id: "Choose an active wallet.",
        }),
        ["invoice_02"],
      ),
    ).toEqual({
      refused: {},
      other: ["Invoice not found.", "Choose an active wallet."],
    });
  });
});
