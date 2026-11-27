import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Button from "./button";

describe("Button", () => {
  it("is normal size unless a size is given", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass("text-base", "px-10");
  });

  it("uses the size it is given", () => {
    render(<Button size="SMALL">Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass("text-sm", "px-5");
  });
});
