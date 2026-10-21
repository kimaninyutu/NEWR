import { screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { describe, expect, it } from "vitest";
import { axiosInstance } from "@/utils/lib/api";
import { getStoreState, type RootState } from "@/utils/lib/store/store";
import { makeAuthState } from "./factories/user";
import { renderWithProviders } from "./render";

function SessionLabel() {
  const token = useSelector((state: RootState) => state.auth.token);
  return <p>{token ? "Signed in" : "Signed out"}</p>;
}

describe("shared unit-test store", () => {
  it("uses the rendered store for service authorization", async () => {
    const { store } = renderWithProviders(<SessionLabel />, {
      preloadedState: { auth: makeAuthState() },
    });
    expect(screen.getByText("Signed in")).toBeInTheDocument();
    expect(getStoreState()).toBe(store.getState());

    // A local adapter checks the real request interceptor without network I/O.
    await axiosInstance.get("/unit-store", {
      adapter: async (config) => {
        expect(config.headers.get("Authorization")).toBe("Bearer test-token");
        return { data: null, status: 200, statusText: "OK", headers: {}, config };
      },
    });
  });

  it("resets the rendered and service store before the next test", () => {
    const { store } = renderWithProviders(<SessionLabel />);
    expect(screen.getByText("Signed out")).toBeInTheDocument();
    expect(store.getState().auth.token).toBeNull();
    expect(getStoreState()).toBe(store.getState());
  });
});
