import { screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { apiService } from "./api";
import { browserNavigation } from "./api-client";
import type { RootState } from "./store/store";
import useRequest from "@/api/hooks/useRequest";
import { renderWithProviders } from "@/test/render";
import { resetTestStore, getTestStore } from "@/test/store";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { server } from "@/test/mocks/server";

const endpoint = `${import.meta.env.VITE_API_URL}/test-private`;
const request = () => apiService.get<{ status: "success"; message: string; data: null }>("/test-private");

function SessionExample() {
  const token = useSelector((state: RootState) => state.auth.token);
  const { queryFn, error } = useRequest(request, undefined);
  return <>
    <p>{token ? "Signed in" : "Signed out"}</p>
    <button onClick={() => void queryFn(undefined)}>Load account</button>
    {error && <p role="alert">{error}</p>}
  </>;
}

describe("isolated API and Redux wiring", () => {
  it("uses the rendered store's token and clears that store after a private 401", async () => {
    const redirect = vi.spyOn(browserNavigation, "replace").mockImplementation(() => {});
    let authorization: string | null = null;
    server.use(http.get(endpoint, ({ request }) => {
      authorization = request.headers.get("authorization");
      return HttpResponse.json({ message: "Session expired" }, { status: 401 });
    }));
    const { user, store } = renderWithProviders(<SessionExample />, {
      preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
    });
    expect(screen.getByText("Signed in")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Load account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Session expired");
    expect(authorization).toBe("Bearer test-token");
    expect(screen.getByText("Signed out")).toBeInTheDocument();
    expect(store.getState().business.business_id).toBeNull();
    expect(redirect).toHaveBeenCalledWith("/auth/session-expired");
  });

  it.each([
    { skipAuth: true },
    { skip401Redirect: true },
  ])("preserves the session for a 401 with %j", async (options) => {
    const redirect = vi.spyOn(browserNavigation, "replace").mockImplementation(() => {});
    const store = resetTestStore({ auth: makeAuthState(), business: makeBusinessState() });
    let authorization: string | null = null;
    server.use(http.get(endpoint, ({ request }) => {
      authorization = request.headers.get("authorization");
      return HttpResponse.json({ message: "Rejected" }, { status: 401 });
    }));
    await expect(apiService.get("/test-private", options)).rejects.toMatchObject({ response: { status: 401 } });
    expect(authorization).toBe("skipAuth" in options ? null : "Bearer test-token");
    expect(store.getState().auth.token).toBe("test-token");
    expect(store.getState().business.business_id).toBe("test-business");
    expect(redirect).not.toHaveBeenCalled();
  });

  it("starts with a clean store in the next test", () => {
    expect(getTestStore().getState().auth.token).toBeNull();
    expect(getTestStore().getState().business.business_id).toBeNull();
  });

  it("fails an unhandled request without reaching a live backend", async () => {
    const diagnostic = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(apiService.get("/test-unhandled")).rejects.toBeDefined();
    expect(diagnostic).toHaveBeenCalledWith(
      expect.stringContaining("without a matching request handler"),
    );
  });
});
