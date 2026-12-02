import { screen } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { payrollRoutes } from "../routes";
import { PayrollSubPage } from "./payroll-sub-page";

/** Shows where a tab sent the business, and which tab it asked for. */
function PayrollProbe() {
  const location = useLocation();
  const tab = (location.state as { tab?: string } | null)?.tab;
  return <p data-testid="payroll">{`${location.pathname} ${tab}`}</p>;
}

const renderSubPage = () =>
  renderWithProviders(
    <Routes>
      <Route path={payrollRoutes.home} element={<PayrollProbe />} />
      <Route
        path={payrollRoutes.editSchedule}
        element={
          <PayrollSubPage>
            <p>Edit page</p>
          </PayrollSubPage>
        }
      />
    </Routes>,
    { initialEntries: ["/payroll/pay-runs/sched_01/edit"] },
  );

describe("Payroll sub-pages", () => {
  it("keep the Payroll tabs, on Pay Runs, above the page", () => {
    renderSubPage();

    expect(screen.getByRole("navigation", { name: "Payroll sections" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pay Runs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("Edit page")).toBeInTheDocument();
  });

  it("open the Payroll page on the tab chosen", async () => {
    const { user } = renderSubPage();

    await user.click(screen.getByRole("button", { name: "Payments" }));

    expect(screen.getByTestId("payroll")).toHaveTextContent("/payroll payments");
  });
});
