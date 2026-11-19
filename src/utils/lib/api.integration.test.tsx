import { screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { apiService } from "./api";
import { SESSION_ENDED_KEY } from "./session";
import type { RootState } from "./store/store";
import useRequest from "@/api/hooks/useRequest";
import { renderWithProviders } from "@/test/render";
import { resetTestStore, getTestStore } from "@/test/store";
import { makeAuthState } from "@/test/factories/user";
import { makeBusinessState } from "@/test/factories/business";
import { server } from "@/test/mocks/server";

const apiUrl = import.meta.env.VITE_API_URL;
const endpoint = `${apiUrl}/test-private`;
const request = () => apiService.get<{ status: "success"; message: string; data: null }>("/test-private");
const sessionEndedReason = () =>
  JSON.parse(localStorage.getItem(SESSION_ENDED_KEY) ?? "null")?.reason ?? null;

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
  it("uses the rendered store's token and expires that session after a private 401", async () => {
    // jsdom reports the session-expired page load as "not implemented".
    vi.spyOn(console, "error").mockImplementation(() => {});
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
    expect(store.getState().auth.sessionExpired).toBe(true);
    expect(store.getState().business.business_id).toBeNull();
    expect(sessionEndedReason()).toBe("expired");
  });

  it("refreshes the token after a 401 and retries the request once", async () => {
    const store = resetTestStore({
      auth: makeAuthState({ refreshToken: "test-refresh" }),
      business: makeBusinessState(),
    });
    const sent: (string | null)[] = [];
    server.use(
      http.get(endpoint, ({ request }) => {
        const authorization = request.headers.get("authorization");
        sent.push(authorization);
        return authorization === "Bearer new-token"
          ? HttpResponse.json({ status: "success", message: "ok", data: null })
          : HttpResponse.json({ message: "Token expired" }, { status: 401 });
      }),
      http.post(`${apiUrl}/auth/refresh`, () => HttpResponse.json({
        data: {
          token: "new-token",
          refresh_token: "new-refresh",
          refresh_token_expires_at: "2099-01-01T00:00:00Z",
          idle_timeout_seconds: 900,
        },
      })),
    );
    await expect(request()).resolves.toMatchObject({ status: 200 });
    expect(sent).toEqual(["Bearer test-token", "Bearer new-token"]);
    expect(store.getState().auth.token).toBe("new-token");
    expect(store.getState().auth.refreshToken).toBe("new-refresh");
    expect(sessionEndedReason()).toBeNull();
  });

  it.each([
    { skipAuth: true },
    { skip401Redirect: true },
  ])("preserves the session for a 401 with %j", async (options) => {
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
    expect(sessionEndedReason()).toBeNull();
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
