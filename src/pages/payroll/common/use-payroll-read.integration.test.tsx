import { useState } from "react";
import { delay, http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { usePayrollRead } from "./use-payroll-read";

const summary = "https://api.rolla.test/test-business/payroll/reports/summary";

const ok = (data: unknown) =>
  HttpResponse.json({ status: "success", message: "OK", data });

function Summary() {
  const [year, setYear] = useState(2026);
  const { data, error, loading, reload } = usePayrollRead<{ year: number }>(
    "reports/summary",
    { year },
  );
  return (
    <div>
      <button onClick={() => setYear(2027)}>Next year</button>
      <button onClick={reload}>Reload</button>
      {loading && <p>Loading</p>}
      {data && <p>Year {data.year}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

const renderSummary = (businessId: string | null = "test-business") =>
  renderWithProviders(<Summary />, {
    preloadedState: {
      business: makeBusinessState({ business_id: businessId }),
    },
  });

describe("usePayrollRead", () => {
  it("reads the payroll resource for the selected business with its params", async () => {
    server.use(
      http.get(summary, ({ request }) =>
        ok({ year: Number(new URL(request.url).searchParams.get("year")) }),
      ),
    );
    renderSummary();
    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(await screen.findByText("Year 2026")).toBeInTheDocument();
  });

  it("shows the API's error message", async () => {
    server.use(
      http.get(summary, () =>
        HttpResponse.json(
          { status: "error", message: "Payroll is not set up yet." },
          { status: 409 },
        ),
      ),
    );
    renderSummary();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Payroll is not set up yet.",
    );
  });

  it("asks for a business instead of calling the API when none is selected", () => {
    renderSummary(null);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Select a business to view payroll.",
    );
    expect(screen.queryByText("Loading")).not.toBeInTheDocument();
  });

  it("reads again on reload", async () => {
    let calls = 0;
    server.use(http.get(summary, () => ok({ year: 2026 + calls++ })));
    const { user } = renderSummary();
    await screen.findByText("Year 2026");
    await user.click(screen.getByRole("button", { name: "Reload" }));
    expect(await screen.findByText("Year 2027")).toBeInTheDocument();
  });

  it("drops a slow response for params that have since changed", async () => {
    server.use(
      http.get(summary, async ({ request }) => {
        const year = Number(new URL(request.url).searchParams.get("year"));
        if (year === 2026) await delay(200);
        return ok({ year });
      }),
    );
    const { user } = renderSummary();
    await user.click(screen.getByRole("button", { name: "Next year" }));
    expect(await screen.findByText("Year 2027")).toBeInTheDocument();
    await delay(300);
    expect(screen.getByText("Year 2027")).toBeInTheDocument();
    expect(screen.queryByText("Year 2026")).not.toBeInTheDocument();
  });
});
