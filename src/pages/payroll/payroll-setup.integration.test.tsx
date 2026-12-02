import { delay, http, HttpResponse } from "msw";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { makeBusinessState } from "@/test/factories/business";
import { makePayrollMetadata } from "@/test/factories/payroll";
import type { PayrollSettings } from "@/utils/lib/types/payroll.types";
import PayRoll from "./payroll";
import { payRunsTabState } from "./routes";

// Requests and responses follow Hiring_API.md: "Payroll" (setup wizard,
// create a schedule, add employees), "List hires" and the wallets list.
const api = "https://api.rolla.test/test-business";
const payroll = `${api}/payroll`;
const WALLET_ID = "00000000-0000-4000-8000-000000000000";

const ok = (data: unknown) =>
  HttpResponse.json({ status: "success", message: "OK", data });
const rejected = (status: number, message: string, errors?: Record<string, string>) =>
  HttpResponse.json(
    { status: "error", message, ...(errors && { data: { errors } }) },
    { status },
  );

const freshSettings = (overrides: Partial<PayrollSettings> = {}): PayrollSettings => ({
  first_pay_date: null,
  wallet: null,
  tax_details: {
    country: null,
    business_number: null,
    reference_number: null,
    tax_form: null,
    federal_remittance_frequency: null,
    provincial_remittance_frequency: null,
  },
  tax_filing_enabled: false,
  authorization: null,
  setup_completed: false,
  missing: ["first_pay_date", "wallet_account_id", "tax_details.business_number"],
  ...overrides,
});

const ada = {
  hire_id: "hire_03",
  full_name: "Ada Lovelace",
  email: "ada@example.com",
  category: "global_employee",
  country: "CA",
  job_title: "Backend Engineer",
  start_date: "2026-12-01",
  compensation: { currency: "CAD", type: "salary", pay_frequency: "monthly" },
};

const wallets = [
  { account_id: WALLET_ID, currency: "CAD", balance: "50000.0000", status: "active" },
  { account_id: "wallet-pending", currency: "USD", balance: "0", status: "pending" },
];

const metadata = makePayrollMetadata();

/** Every read the wizard makes, with `settings` answered from a list in order. */
function serveReads(...settings: PayrollSettings[]) {
  const hireQueries: URLSearchParams[] = [];
  let read = 0;
  server.use(
    http.get(`${payroll}/settings`, () =>
      ok({ settings: settings[Math.min(read++, settings.length - 1)] }),
    ),
    http.get(`${payroll}/metadata`, () => ok(metadata)),
    http.get(`${api}/wallets`, () => ok(wallets)),
    http.get(`${api}/hires`, ({ request }) => {
      hireQueries.push(new URL(request.url).searchParams);
      return ok({ hires: [ada] });
    }),
  );
  return { hireQueries };
}

/** Records the wizard's writes; each handler can be replaced per test. */
function serveWrites() {
  const writes: { method: string; path: string; body: unknown }[] = [];
  const record = async (request: Request) => {
    writes.push({
      method: request.method,
      path: new URL(request.url).pathname.replace("/test-business/payroll/", ""),
      body: await request.json(),
    });
  };
  server.use(
    http.put(`${payroll}/settings`, async ({ request }) => {
      await record(request);
      return ok({ settings: freshSettings() });
    }),
    http.post(`${payroll}/settings/complete`, async ({ request }) => {
      await record(request);
      return ok({ settings: freshSettings({ setup_completed: true }) });
    }),
    http.post(`${payroll}/schedules`, async ({ request }) => {
      await record(request);
      return ok({ schedule: { schedule_id: "sched_01" } });
    }),
    http.post(`${payroll}/schedules/sched_01/employees`, async ({ request }) => {
      await record(request);
      return ok({});
    }),
  );
  return writes;
}

const renderPayroll = () =>
  renderWithProviders(<PayRoll />,
    { preloadedState: { business: makeBusinessState() } },
  );

type User = ReturnType<typeof renderPayroll>["user"];

const clickButton = (user: User, name: string | RegExp) =>
  user.click(screen.getByRole("button", { name }));

async function addAdaToTeam(user: User) {
  await clickButton(user, "Get Started");
  await user.click(await screen.findByRole("button", { name: "Add team member" }));
  await user.click(await screen.findByRole("checkbox", { name: "Select Ada Lovelace" }));
  await clickButton(user, "Add Employee");
  await screen.findByText("Your team is ready");
}

/** Team -> Schedule (period starting 1 Jan 2027) -> Wallet -> Tax info. */
async function walkToTaxInfo(user: User) {
  await addAdaToTeam(user);
  await clickButton(user, "Continue");
  fireEvent.change(await screen.findByLabelText(/Pay Period Start/, { selector: "input" }), {
    target: { value: "2027-01-01" },
  });
  await clickButton(user, "Continue");
  await user.click(await screen.findByRole("button", { name: /Canadian Dollar \(CAD\)/ }));
  await clickButton(user, "Continue");
  await screen.findByText("Add your tax information");
}

describe("Payroll setup", () => {
  // Each step scrolls to the top, which jsdom does not implement.
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  it("shows the tabs over a shimmer of the page while the setup state loads", async () => {
    server.use(http.get(`${payroll}/settings`, () => delay("infinite")));
    const { container } = renderPayroll();

    expect(await screen.findByRole("status", { name: "Loading payroll" })).toBeInTheDocument();
    expect(container.querySelector(".rolla-loader")).toBeNull();
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    // The tabs are real; everything under them is shimmer.
    const tabs = within(screen.getByRole("navigation", { name: "Payroll sections" }));
    expect(tabs.getAllByRole("button").map((tab) => tab.textContent)).toEqual([
      "Overview",
      "Pay Runs",
      "Payments",
      "Reports",
    ]);
    expect(screen.queryByText("Current Period")).not.toBeInTheDocument();
    expect(screen.queryByText("Setup Payroll")).not.toBeInTheDocument();
  });

  it("shimmers Pay Runs, not the Overview, when the page opens on Pay Runs", async () => {
    server.use(http.get(`${payroll}/settings`, () => delay("infinite")));
    renderWithProviders(<PayRoll />, {
      preloadedState: { business: makeBusinessState() },
      initialEntries: [{ pathname: "/payroll", state: payRunsTabState }],
    });

    expect(
      await screen.findByRole("status", { name: "Loading pay run schedules" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Active Pay Runs" })).toBeInTheDocument();
    expect(
      screen.queryByRole("status", { name: "Loading upcoming pay run" }),
    ).not.toBeInTheDocument();
  });

  it("shows the payroll tabs once setup is complete", async () => {
    serveReads(freshSettings({ setup_completed: true, missing: [] }));
    renderPayroll();
    expect(await screen.findByRole("navigation", { name: "Payroll sections" })).toBeInTheDocument();
    expect(screen.queryByText("Setup Payroll")).not.toBeInTheDocument();
  });

  it("offers a retry when the setup state cannot be read", async () => {
    let calls = 0;
    server.use(
      http.get(`${payroll}/settings`, () =>
        calls++ === 0
          ? rejected(503, "Payroll is unavailable right now.")
          : ok({ settings: freshSettings() }),
      ),
    );
    const { user } = renderPayroll();
    expect(await screen.findByRole("alert")).toHaveTextContent("Payroll is unavailable right now.");
    // The tabs stay, as on every Payroll page.
    expect(screen.getByRole("navigation", { name: "Payroll sections" })).toBeInTheDocument();
    await clickButton(user, "Try again");
    expect(await screen.findByText("Setup Payroll")).toBeInTheDocument();
  });

  it("saves each step, completes setup and creates the first schedule with the team", async () => {
    const { hireQueries } = serveReads(
      freshSettings(),
      freshSettings({ setup_completed: true, missing: [] }),
    );
    const writes = serveWrites();
    const { user } = renderPayroll();

    await screen.findByText("Setup Payroll");
    await addAdaToTeam(user);
    expect(hireQueries[0].get("status")).toBe("active");
    await clickButton(user, "Continue");

    // Ada is paid monthly, so the schedule starts as a monthly one.
    expect(await screen.findByRole("option", { name: "Monthly", selected: true })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Pay Period Start/, { selector: "input" }), {
      target: { value: "2027-01-01" },
    });
    // The period ends Sun Jan 31, so the first weekday after it is suggested.
    const payDate = screen.getByLabelText(/Payment Date/, { selector: "input" });
    expect(payDate).toHaveValue("2027-02-01");
    // The business picks its own pay date; no funding rule is made up here.
    fireEvent.change(payDate, { target: { value: "2027-02-03" } });
    expect(screen.queryByText(/Wallet needs to be funded/)).not.toBeInTheDocument();
    await clickButton(user, "Continue");

    // Only active wallets can fund payroll.
    expect(await screen.findByRole("button", { name: /Canadian Dollar \(CAD\)/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /US Dollar/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Canadian Dollar \(CAD\)/ }));
    await clickButton(user, "Continue");

    // Filing is off: no Authorization step, so tax info is the last one.
    await screen.findByText("Add your tax information");
    expect(screen.queryByText("Authorization")).not.toBeInTheDocument();
    const complete = screen.getByRole("button", { name: "Complete setup" });
    expect(complete).toBeDisabled();
    await user.selectOptions(screen.getByLabelText(/Country/), "CA");
    await user.type(screen.getByLabelText(/Business Number/), "123456789RP0001");
    await user.selectOptions(
      (await screen.findAllByRole("option", { name: "Quarterly" }))[0].closest("select")!,
      "quarterly",
    );
    await user.click(complete);

    const dialog = await screen.findByText("Payroll setup completed");
    expect(writes).toEqual([
      { method: "PUT", path: "settings", body: { first_pay_date: "2027-02-03" } },
      { method: "PUT", path: "settings", body: { wallet_account_id: WALLET_ID } },
      {
        method: "PUT",
        path: "settings",
        body: {
          tax_details: {
            country: "CA",
            business_number: "123456789RP0001",
            reference_number: null,
            tax_form: null,
            federal_remittance_frequency: "quarterly",
            provincial_remittance_frequency: null,
          },
        },
      },
      { method: "POST", path: "settings/complete", body: {} },
      {
        method: "POST",
        path: "schedules",
        body: {
          name: "Monthly Schedule",
          frequency: "monthly",
          first_period_start: "2027-01-01",
          first_pay_date: "2027-02-03",
          wallet_account_id: WALLET_ID,
        },
      },
      { method: "POST", path: "schedules/sched_01/employees", body: { hire_ids: ["hire_03"] } },
    ]);

    expect(dialog.parentElement).not.toHaveTextContent("could not be finished");
    await clickButton(user, "Go to payroll");
    expect(await screen.findByRole("navigation", { name: "Payroll sections" })).toBeInTheDocument();
  });

  it("keeps the business on the step and shows why a save was refused", async () => {
    serveReads(freshSettings());
    serveWrites();
    server.use(
      http.put(`${payroll}/settings`, () =>
        rejected(422, "Please check the highlighted fields and try again.", {
          first_pay_date: "first_pay_date must be a valid date.",
        }),
      ),
    );
    const { user } = renderPayroll();
    await screen.findByText("Setup Payroll");
    await addAdaToTeam(user);
    await clickButton(user, "Continue");
    await clickButton(user, "Continue");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "first_pay_date must be a valid date.",
    );
    expect(screen.getByText("Set your first pay schedule")).toBeInTheDocument();
  });

  it("still completes setup when the first schedule cannot be created, and says so", async () => {
    serveReads(freshSettings());
    const writes = serveWrites();
    server.use(
      http.post(`${payroll}/schedules`, () =>
        rejected(422, "Please check the highlighted fields and try again.", {
          first_pay_date: "first_pay_date must be on or after first_period_start.",
        }),
      ),
    );
    const { user } = renderPayroll();
    await screen.findByText("Setup Payroll");
    await walkToTaxInfo(user);
    await user.type(screen.getByLabelText(/Business Number/), "123456789RP0001");
    await clickButton(user, "Complete setup");

    const modal = (await screen.findByText("Payroll setup completed")).parentElement!;
    expect(within(modal).getByText(/could not be finished/)).toHaveTextContent(
      "first_pay_date must be on or after first_period_start.",
    );
    expect(writes.map(({ path }) => path)).toContain("settings/complete");
    expect(writes.map(({ path }) => path)).not.toContain("schedules/sched_01/employees");
  });

  it("does not create a schedule when setup itself is refused", async () => {
    serveReads(freshSettings());
    const writes = serveWrites();
    server.use(
      http.post(`${payroll}/settings/complete`, () =>
        rejected(422, "Please check the highlighted fields and try again.", {
          wallet_account_id: "wallet_account_id is required before payroll can be set up.",
        }),
      ),
    );
    const { user } = renderPayroll();
    await screen.findByText("Setup Payroll");
    await walkToTaxInfo(user);
    await user.type(screen.getByLabelText(/Business Number/), "123456789RP0001");
    await clickButton(user, "Complete setup");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "wallet_account_id is required before payroll can be set up.",
    );
    expect(writes.map(({ path }) => path)).not.toContain("schedules");
    expect(screen.queryByText("Payroll setup completed")).not.toBeInTheDocument();
  });

  /** Tax filing on: walks to the Authorization step and fills in the signer. */
  async function walkToAuthorization(user: User) {
    await screen.findByText("Setup Payroll");
    await walkToTaxInfo(user);
    expect(screen.getByText("Authorization")).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Business Number/), "123456789RP0001");
    await clickButton(user, "Continue");
    await screen.findByText("Review and sign");
    await user.type(screen.getByLabelText(/Full Name/), "Rain Olive");
    await user.type(screen.getByLabelText(/Position Held/), "Head HR");
  }

  const signed = {
    authorization_id: "auth_01",
    signer_name: "Rain Olive",
    signer_title: "Head HR",
    signature_type: "typed",
    signed_at: "2026-12-02T10:00:00.000Z",
  } as const;

  it("saves a typed signature as the tax authorization before setup completes", async () => {
    serveReads(freshSettings({ tax_filing_enabled: true }));
    const writes = serveWrites();
    server.use(
      http.post(`${payroll}/settings/authorization`, async ({ request }) => {
        writes.push({ method: "POST", path: "settings/authorization", body: await request.json() });
        return ok({ settings: freshSettings({ tax_filing_enabled: true, authorization: signed }) });
      }),
    );
    const { user } = renderPayroll();
    await walkToAuthorization(user);

    await user.click(screen.getByRole("tab", { name: "type" }));
    await user.type(screen.getByLabelText("Typed signature"), "Rain Olive");
    await user.click(screen.getByRole("checkbox", { name: /authorized to sign/ }));
    // Setup cannot finish until the signature is saved.
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    await clickButton(user, "Agree and Sign Document");

    expect(await screen.findByRole("status")).toHaveTextContent("Signed on Dec 2, 2026.");
    expect(writes.find(({ path }) => path === "settings/authorization")?.body).toEqual({
      signer_name: "Rain Olive",
      signer_title: "Head HR",
      authorized: true,
      signature_type: "typed",
      typed_signature: "Rain Olive",
    });
    await clickButton(user, "Continue");
    expect(await screen.findByText("Payroll setup completed")).toBeInTheDocument();
    expect(writes.map(({ path }) => path)).toContain("settings/complete");
  });

  it("uploads a PNG signature first and signs with its key, refusing other files", async () => {
    serveReads(freshSettings({ tax_filing_enabled: true }));
    const writes = serveWrites();
    const uploads: string[] = [];
    server.use(
      http.post(`${payroll}/settings/authorization/presigned-url`, async ({ request }) => {
        writes.push({ method: "POST", path: "settings/authorization/presigned-url", body: await request.json() });
        return ok({
          upload_url: "https://storage.rolla.test/signature.png",
          file_key: "business-payroll/test-business/authorization/signature/abc-signature.png",
          method: "PUT",
          headers: { "Content-Type": "image/png" },
          expires_at: "2026-12-02T10:15:00.000Z",
        });
      }),
      http.put("https://storage.rolla.test/signature.png", ({ request }) => {
        uploads.push(request.headers.get("Content-Type") ?? "");
        return new HttpResponse(null, { status: 200 });
      }),
      http.post(`${payroll}/settings/authorization`, async ({ request }) => {
        writes.push({ method: "POST", path: "settings/authorization", body: await request.json() });
        return ok({
          settings: freshSettings({
            tax_filing_enabled: true,
            authorization: { ...signed, signature_type: "drawn" },
          }),
        });
      }),
    );
    const { user } = renderPayroll();
    await walkToAuthorization(user);

    // The picker offers PNGs only; a file chosen anyway is refused, not uploaded.
    const fileInput = screen.getByLabelText("Signature file");
    const pdf = new File(["%PDF"], "signature.pdf", { type: "application/pdf" });
    fireEvent.change(fileInput, { target: { files: [pdf] } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Upload your signature as a PNG of up to 1 MB.");

    const png = new File([new Uint8Array([137, 80, 78, 71])], "signature.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [png] } });
    expect(await screen.findByAltText("Uploaded signature")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /authorized to sign/ }));
    await clickButton(user, "Agree and Sign Document");

    expect(await screen.findByRole("status")).toHaveTextContent("Signed on Dec 2, 2026.");
    expect(uploads).toEqual(["image/png"]);
    expect(writes.filter(({ path }) => path.startsWith("settings/authorization")).map(({ body }) => body)).toEqual([
      { file_name: "signature.png", content_type: "image/png", size_bytes: 4 },
      {
        signer_name: "Rain Olive",
        signer_title: "Head HR",
        authorized: true,
        signature_type: "drawn",
        file_key: "business-payroll/test-business/authorization/signature/abc-signature.png",
        file_name: "signature.png",
        content_type: "image/png",
        size_bytes: 4,
      },
    ]);
  });
});
