import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { expect, it } from "vitest";
import ProtectRoute from "./protect-route";
import { renderWithProviders } from "@/test/render";
import { makeAuthState } from "@/test/factories/user";

function RouteExample() {
  return <Routes>
    <Route path="/private" element={<ProtectRoute><p>Private content</p></ProtectRoute>} />
    <Route path="/auth/login" element={<p>Login screen</p>} />
  </Routes>;
}

it("redirects a signed-out user to login", async () => {
  renderWithProviders(<RouteExample />, { initialEntries: ["/private"] });
  expect(await screen.findByText("Login screen")).toBeInTheDocument();
});

it("allows access using the fresh provider store", () => {
  renderWithProviders(<RouteExample />, {
    initialEntries: ["/private"], preloadedState: { auth: makeAuthState() },
  });
  expect(screen.getByText("Private content")).toBeInTheDocument();
});
