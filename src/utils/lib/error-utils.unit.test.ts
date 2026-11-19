import { describe, expect, it } from "vitest";
import { AxiosError } from "axios";
import {
  NO_CONNECTION_MESSAGE,
  TIMEOUT_MESSAGE,
  getErrorMessage,
} from "./error-utils";

// A request that went out but got no reply, failing with the given code.
const noReply = (code: string) =>
  new AxiosError("failed", code, undefined, {});

describe("getErrorMessage", () => {
  it("says the request is slow, not that the connection is down, on a timeout", () => {
    expect(getErrorMessage(noReply(AxiosError.ECONNABORTED))).toBe(TIMEOUT_MESSAGE);
    expect(getErrorMessage(noReply(AxiosError.ETIMEDOUT))).toBe(TIMEOUT_MESSAGE);
  });

  it("says Rolla couldn't be reached when no reply came back", () => {
    expect(getErrorMessage(noReply(AxiosError.ERR_NETWORK))).toBe(NO_CONNECTION_MESSAGE);
  });
});
