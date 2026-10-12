import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import useRequest from "./useRequest";
import { server } from "../../test/mocks/server";



const endpoint = `https://api.rolla.test/test-profile`;
const loadProfile = () => axios.get<{
  status: "success" | "error";
  message: string;
  data: { name: string };
}>(endpoint);

function ProfileExample() {
  const { queryFn, data, loading, error } = useRequest(loadProfile, undefined);
  return (
    <div>
      <button disabled={loading} onClick={() => void queryFn(undefined)}>Load profile</button>
      {data && <p>{data.name}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

it("renders the response after the user requests a profile", async () => {
  server.use(http.get(endpoint, () => HttpResponse.json({
    status: "success", message: "Loaded", data: { name: "Example business" },
  })));
  const user = userEvent.setup();
  render(<ProfileExample />);
  await user.click(screen.getByRole("button", { name: "Load profile" }));
  expect(await screen.findByText("Example business")).toBeInTheDocument();
});

it("renders server feedback when the request is rejected", async () => {
  server.use(http.get(endpoint, () => HttpResponse.json({
    message: "Profile unavailable",
  }, { status: 503 })));
  const user = userEvent.setup();
  render(<ProfileExample />);
  await user.click(screen.getByRole("button", { name: "Load profile" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Profile unavailable");
});
