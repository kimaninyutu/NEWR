import { HttpResponse } from "msw";

// Envelopes and paths for the payroll API ("Payroll" in Hiring_API.md) as the
// test business sees it.

export const payroll = "https://api.rolla.test/test-business/payroll";

export const ok = (data: unknown, message = "OK") =>
  HttpResponse.json({ status: "success", message, data });

export const rejected = (status: number, message: string, errors?: Record<string, string>) =>
  HttpResponse.json(
    { status: "error", message, ...(errors && { data: { errors } }) },
    { status },
  );

export type Write = { method: string; path: string; body?: unknown };

/** Records a write (path relative to the payroll base) and answers it with `data`. */
export const recordTo =
  (writes: Write[], data: unknown = {}, message?: string) =>
  async ({ request }: { request: Request }) => {
    const text = await request.text();
    writes.push({
      method: request.method,
      path: new URL(request.url).pathname.replace("/test-business/payroll/", ""),
      ...(text && { body: JSON.parse(text) }),
    });
    return ok(data, message);
  };
