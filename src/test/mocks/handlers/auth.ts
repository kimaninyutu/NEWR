import { http, HttpResponse } from "msw";
import type { LoginSuccessData } from "@/utils/lib/types/user.types";
import { makeUser } from "@/test/factories/user";

export function loginSuccessHandler(overrides: Partial<LoginSuccessData> = {}) {
  return http.post(`${import.meta.env.VITE_API_URL}/auth/login`, () =>
    HttpResponse.json({
      status: "success", message: "Signed in",
      data: { account: makeUser(), token: "test-token", is_verified: true, ...overrides },
    }),
  );
}
