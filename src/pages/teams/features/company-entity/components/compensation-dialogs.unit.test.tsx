import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AllowanceDialog, DeductionDialog } from "./compensation-dialogs";

vi.mock("@/pages/teams/hooks/hiring-form-context", () => ({
  useHiringMetadata: () => ({
    allowance_types: [{ key: "fixed", label: "Fixed" }],
    deduction_types: [{ key: "health", label: "Health" }],
    currencies: [{ key: "CAD", label: "CAD" }],
  }),
  selectOptions: (items: { key: string; label: string }[]) =>
    items.map((item) => ({ value: item.key, label: item.label })),
}));

beforeEach(() => {
  if (!HTMLDialogElement.prototype.showModal)
    HTMLDialogElement.prototype.showModal = function () {};
  if (!HTMLDialogElement.prototype.close)
    HTMLDialogElement.prototype.close = function () {};
});

describe("compensation edit dialogs", () => {
  it("initializes and saves an edited allowance", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <AllowanceDialog
        currency="CAD"
        payFrequency="monthly"
        initialValue={{
          name: "Home office",
          amount: "1200",
          frequency: "monthly",
          allowance_type: "fixed",
          currency: "CAD",
          effective_on: "2026-12-01",
          unassign_on: "",
        }}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue("Home office")).toBeInTheDocument();
    expect(screen.getByDisplayValue("1,200")).toBeInTheDocument();
    await user.click(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Home office", amount: "1200" }),
    );
  });

  it("initializes and saves an edited deduction with both amounts", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <DeductionDialog
        initialValue={{
          category: "health",
          type: "Premium",
          description: "Health plan",
          provider: "Provider",
          employee: { calculation: "fixed", amount: "50" },
          company: { calculation: "fixed", amount: "75" },
          effective_date: "2026-12-01",
          end_date: "",
        }}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue("Health plan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("50")).toBeInTheDocument();
    expect(screen.getByDisplayValue("75")).toBeInTheDocument();
    await user.click(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        category: "health",
        description: "Health plan",
        employee: expect.objectContaining({ amount: "50" }),
        company: expect.objectContaining({ amount: "75" }),
      }),
    );
  });
});
